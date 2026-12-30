import { cookies } from "next/headers";
import {
  ADMIN_COOKIE_NAME,
  verifySessionToken,
  type AdminSessionPayload,
} from "./auth";

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
