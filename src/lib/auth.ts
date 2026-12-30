export const ADMIN_COOKIE_NAME = "wlc_admin_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 12; // 12 horas

export interface AdminSessionPayload {
  user: string;
  iat: number;
  exp: number;
}

function getSessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "Configura ADMIN_SESSION_SECRET (mínimo 16 caracteres) en las variables de entorno."
    );
  }
  return secret;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(input: string): Uint8Array {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function timingSafeEqualString(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);
  const maxLen = Math.max(aBytes.length, bBytes.length);
  let diff = aBytes.length ^ bBytes.length;

  for (let i = 0; i < maxLen; i += 1) {
    diff |= (aBytes[i] ?? 0) ^ (bBytes[i] ?? 0);
  }

  return diff === 0;
}

function toArrayBuffer(input: string): ArrayBuffer {
  const encoded = new TextEncoder().encode(input);
  const buffer = new ArrayBuffer(encoded.byteLength);
  new Uint8Array(buffer).set(encoded);
  return buffer;
}

async function signHmac(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    toArrayBuffer(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, toArrayBuffer(message));
  return toBase64Url(new Uint8Array(signature));
}

export function verifyAdminCredentials(username: string, password: string): boolean {
  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedPass = process.env.ADMIN_PASSWORD;

  if (!expectedUser || !expectedPass) {
    throw new Error(
      "Faltan ADMIN_USERNAME o ADMIN_PASSWORD en las variables de entorno."
    );
  }

  const userOk = timingSafeEqualString(username.trim(), expectedUser.trim());
  const passOk = timingSafeEqualString(password, expectedPass);
  return userOk && passOk;
}

export async function createSessionToken(username: string): Promise<string> {
  const secret = getSessionSecret();
  const now = Math.floor(Date.now() / 1000);
  const payload: AdminSessionPayload = {
    user: username,
    iat: now,
    exp: now + SESSION_DURATION_SECONDS,
  };

  const payloadEncoded = toBase64Url(
    new TextEncoder().encode(JSON.stringify(payload))
  );
  const signature = await signHmac(payloadEncoded, secret);
  return `${payloadEncoded}.${signature}`;
}

export async function verifySessionToken(
  token: string | undefined | null
): Promise<AdminSessionPayload | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadEncoded, signature] = parts;
  if (!payloadEncoded || !signature) return null;

  try {
    const secret = getSessionSecret();
    const expectedSig = await signHmac(payloadEncoded, secret);
    if (!timingSafeEqualString(signature, expectedSig)) {
      return null;
    }

    const decodedBytes = fromBase64Url(payloadEncoded);
    const payload = JSON.parse(
      new TextDecoder().decode(decodedBytes)
    ) as AdminSessionPayload;

    if (
      !payload ||
      typeof payload.user !== "string" ||
      typeof payload.exp !== "number"
    ) {
      return null;
    }

    const now = Math.floor(Date.now() / 1000);
    if (payload.exp <= now) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export function getAdminCookieOptions() {
  return {
    name: ADMIN_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  };
}
