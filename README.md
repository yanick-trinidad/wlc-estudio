# WLC ESTUDIO — *Arte en tu piel*

Aplicación web full-stack para **WLC ESTUDIO** (Estudio profesional de tatuajes), construida con **Next.js (App Router + TypeScript)**, **Tailwind CSS**, **Lucide Icons** y **Supabase (PostgreSQL)**, lista para subirse a GitHub y desplegarse en Vercel.

---

## Características principales

- **Landing Page Pública (`/`)**:
  - Estética oscura de alto contraste (*Dark Mode* por defecto: `#0A0A0A`, `#141414`, dorado metálico `#D4AF37`, tipografía `Cinzel` + `Inter`).
  - Logotipo oficial en Navbar, Hero y Footer (`/public/images/logo-wlc.jpeg`).
  - Catálogo de estilos: *Blackwork, Realismo, Fine Line, Tradicional, Coberturas y Diseño a Medida*.
  - Formulario de solicitud de reservación conectado a Supabase con generación automática de folio único (`WLC-0001`, `WLC-0002`, ...) y estado inicial `Pendiente`.
  - Botón flotante de WhatsApp y redirección directa prellenada a `https://wa.me/527831487663?text=...` con los datos del cliente y su ID de solicitud.
- **Panel de Administración Protegido (`/admin` y `/admin/login`)**:
  - Autenticación mediante variables de entorno con sesión firmada (`HMAC-SHA256`) en cookie `HttpOnly`.
  - **Corte de caja dinámico por fecha**: total de ventas del día (`$ MXN`), trabajos realizados, citas registradas y selector de fecha para consultar días anteriores o el historial completo.
  - Tabla responsiva (vista de tabla en escritorio y tarjetas táctiles en celular) con las columnas: `ID`, `Fecha`, `Hora`, `Cliente`, `Trabajo realizado`, `Cantidad / Precio ($ MXN)`, `Estado` y `Acciones` (Marcar como realizado y cobrar, Editar, WhatsApp rápido al cliente, Eliminar).
  - Modal rápido para registrar ventas o citas directas (*walk-ins*) y actualizar el monto final.

---

## Estructura del proyecto

```text
wlc-estudio/
├── public/
│   └── images/
│       └── logo-wlc.jpg              # Reemplaza este archivo por tu logo oficial
├── supabase/
│   └── schema.sql                    # Script SQL listo para Supabase
├── src/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── login/page.tsx        # Inicio de sesión del administrador
│   │   │   └── page.tsx              # Dashboard administrativo
│   │   ├── api/
│   │   │   ├── reservaciones/route.ts
│   │   │   └── admin/
│   │   │       ├── login/route.ts
│   │   │       ├── logout/route.ts
│   │   │       └── reservaciones/
│   │   │           ├── route.ts
│   │   │           └── [id]/route.ts
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx                  # Landing page pública
│   ├── components/                   # Componentes UI públicos y de admin
│   ├── lib/                          # Supabase, auth HMAC, WhatsApp y formatos
│   ├── types/                        # Tipos TypeScript de reservaciones
│   └── middleware.ts                 # Protección de rutas /admin y /api/admin
├── .env.example
├── .gitignore
├── next.config.ts
├── package.json
├── tailwind.config.ts
└── README.md
```

> **Nota sobre el logotipo:** Se incluyó un logotipo temporal en `public/images/logo-wlc.jpg` para pruebas inmediatas. Para usar tu logotipo oficial, simplemente sustituye ese archivo manteniendo el mismo nombre `logo-wlc.jpg`.

---

## Guía de puesta en marcha y despliegue

### Paso 1: Ejecutar el SQL en Supabase

1. Entra a [https://supabase.com](https://supabase.com) y crea un nuevo proyecto (o abre uno existente).
2. En el menú lateral izquierdo, abre **SQL Editor** y haz clic en **New query**.
3. Copia todo el contenido del archivo `supabase/schema.sql` de este repositorio y pégalo en el editor.
4. Haz clic en **Run** (Ejecutar). Esto creará:
   - La tabla `public.reservaciones`.
   - La secuencia automática de folios `WLC-0001`, `WLC-0002`, etc.
   - Los índices para consultas rápidas por fecha y estado.
   - La función segura `crear_reservacion_publica` y las políticas de seguridad (RLS).

---

### Paso 2: Configurar variables de entorno

1. En tu proyecto de Supabase ve a **Project Settings → API Keys** y copia:
   - **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`)
   - **Publishable key** (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`)
   - **Secret key** (`SUPABASE_SECRET_KEY` o `SUPABASE_SERVICE_ROLE_KEY`, solo para el servidor del panel `/admin`)
2. En la raíz del proyecto, crea una copia de `.env.example` llamada `.env.local`:

```bash
cp .env.example .env.local
```

3. Configura `.env.local` con tus variables públicas y, para usar el panel `/admin`, añade las credenciales privadas del servidor:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_tu_clave
NEXT_PUBLIC_WHATSAPP_NUMBER=527831487663

# Variables privadas de servidor para el panel /admin (no usar prefijo NEXT_PUBLIC_)
SUPABASE_SECRET_KEY=sb_secret_tu_clave_secreta
ADMIN_USERNAME=admin
ADMIN_PASSWORD=TuPasswordSuperSegura2026!
ADMIN_SESSION_SECRET=una-cadena-aleatoria-secreta-de-al-menos-32-caracteres
```

4. Para probar localmente (requiere Node.js 20+):

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) para la vista pública y [http://localhost:3000/admin](http://localhost:3000/admin) para el panel administrativo.

---

### Paso 3: Subir el proyecto a GitHub

1. Crea un nuevo repositorio vacío en GitHub (por ejemplo `wlc-estudio`).
2. Desde la carpeta `wlc-estudio`, ejecuta:

```bash
git init
git add .
git commit -m "feat: aplicacion web inicial de WLC ESTUDIO"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/wlc-estudio.git
git push -u origin main
```

> Verifica que `.env.local` **no** aparezca en el commit (`.gitignore` ya lo excluye automáticamente).

---

### Paso 4: Desplegar en Vercel

1. Inicia sesión en [https://vercel.com](https://vercel.com) con tu cuenta de GitHub.
2. Haz clic en **Add New… → Project** y selecciona el repositorio `wlc-estudio`.
3. Vercel detectará automáticamente **Next.js**.
4. Antes de desplegar, despliega la sección **Environment Variables** y agrega las variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `NEXT_PUBLIC_WHATSAPP_NUMBER`
   - `SUPABASE_SECRET_KEY` (o `SUPABASE_SERVICE_ROLE_KEY`)
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD`
   - `ADMIN_SESSION_SECRET`
5. Haz clic en **Deploy**. En pocos minutos tendrás tu URL de producción lista con HTTPS, la landing en `/` y el panel protegido en `/admin`.

---

## Seguridad y Checklist previo a Producción (Vercel)

- **Secretos fuera de Git**: `.gitignore` bloquea `.env`, `.env.local` y `.env.*.local`. Antes de hacer `git push`, confirma con `git status` que `.env.local` no aparezca en la lista de cambios.
- **Separación de claves**:
  - Variables con prefijo `NEXT_PUBLIC_` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_WHATSAPP_NUMBER`) son seguras para el navegador.
  - Variables sin prefijo `NEXT_PUBLIC_` (`SUPABASE_SECRET_KEY`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`) solo se leen en el servidor de Next.js y nunca se exponen al cliente.
- **Cabeceras HTTP de seguridad**: `next.config.ts` aplica automáticamente `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` y desactiva `X-Powered-By`.
- **Protección del panel `/admin`**:
  - `src/middleware.ts` bloquea cualquier acceso sin sesión válida a `/admin/*` y `/api/admin/*`.
  - Las cookies de sesión utilizan `HttpOnly`, `SameSite=Lax`, `Secure` en producción y firma `HMAC-SHA256`.
- **Base de datos (Supabase RLS)**: el acceso directo anónimo a `public.reservaciones` está revocado; el formulario público inserta únicamente mediante la función RPC controlada `crear_reservacion_publica`.

