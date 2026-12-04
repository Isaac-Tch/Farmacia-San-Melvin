# Farmacia San Melvin

Tienda en línea y panel administrativo para una farmacia moderna de **El Salvador**, 100 % digital y sin sucursales físicas. Construido con **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS 4** y **Supabase**, con experiencia de compra en español, autenticación por sesión y dashboard de operaciones.

> Proyecto académico/demostrativo listo para desplegar en Vercel. Funciona sin base de datos usando datos de demostración y se conecta a Supabase cuando se configuran las credenciales.

---

## ✨ Características

### Tienda
- Home con hero tipo carrusel, categorías, productos destacados, promociones y newsletter.
- Catálogo con búsqueda, filtros por categoría, disponibilidad y precio, ordenamiento y vista responsive.
- Detalle de producto con galería, calificación, stock, acordeones de información y productos relacionados.
- Reseñas reales: solo pueden publicarlas clientes con cuenta registrada; la home y las fichas muestran estados vacíos honestos cuando aún no hay opiniones.
- Carrito persistente en `localStorage` con drawer lateral, toasts y control de cantidades.
- Checkout validado en servidor: entrega a domicilio en todo El Salvador, datos de contacto, pago, cupón `SANMELVIN10` y stock real.
- Confirmación de pedido con número, total, entrega estimada y aviso de modo demo.
- Login, registro, recuperación y restablecimiento de contraseña, cuenta con historial de pedidos, beneficios y cierre de sesión.
- Contacto con formulario, canales de atención, pasos de compra, preguntas frecuentes y secciones de términos/privacidad.

### Panel administrativo
- Dashboard con KPIs, gráfico de ventas interactivo (7 días / 30 días / 12 meses), ventas por categoría, pedidos recientes, alertas de stock y productos mejor valorados según reseñas reales.
- Productos: búsqueda, filtros por categoría/estado, orden, paginación, exportación CSV, alta/edición, carga de imagen y búsqueda de imágenes en Pixabay.
- Ventas: filtros por estado, búsqueda, exportación CSV, detalle en drawer y actualización de estado.
- Inventario: salud del inventario, existencias por categoría, sugerencia de reposición, exportación CSV y registro de entradas.

### Plataforma
- Server Components para lectura de datos y Client Components para interacción.
- Route Handlers para catálogo, checkout, autenticación, reseñas, newsletter y contacto.
- Sesión firmada con HMAC en cookie `HttpOnly`; contraseñas con `scrypt`.
- Recuperación de contraseña con enlace único firmado, vigencia de **30 minutos** e invalidación automática al cambiar la clave.
- Correo transaccional con Resend; en desarrollo, sin proveedor configurado, se muestra un enlace de prueba.
- RLS en Supabase: catálogo y reseñas activas de lectura pública; datos privados accedidos únicamente desde el servidor con *service role*.
- UI responsive, skeletons de carga, pantallas de error 404/500, `global-error` y metadatos.

---

## 🧪 Cuentas de demostración

El seed crea estas cuentas **solo si ejecutas `npm run seed`**:

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | `admin@sanmelvin.com` | `admin123` |
| Cliente | `cliente@sanmelvin.com` | `cliente123` |

En un proyecto ya poblado, usa una cuenta con rol Administrador existente en la tabla `usuario`. También puedes crear una cuenta nueva desde `/registro` (siempre recibe rol Cliente).

### Cupón
`SANMELVIN10` aplica **10% de descuento** en el checkout.

---

## 🚀 Desarrollo local

Requisitos: **Node.js 20+** y npm.

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

### Variables de entorno

Crea `.env.local` a partir de `.env.example`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=tu-publishable-key

# Solo servidor. Requerida para escribir en Supabase.
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key

# Firma de sesión y tokens de recuperación
AUTH_SECRET=una-cadena-larga-y-aleatoria

# URL pública usada en los enlaces de recuperación
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Correo transaccional (opcional en desarrollo)
RESEND_API_KEY=
EMAIL_FROM="Farmacia San Melvin <no-reply@sanmelvin.com>"

# Búsqueda de imágenes en el panel (opcional)
PIXABAY_API_KEY=
```

Genera un secreto con:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> **Nunca** subas `.env.local` ni la service role key al repositorio. `.env*` ya está ignorado en Git.

### Recuperación de contraseña y correo transaccional

La recuperación de contraseña envía un enlace firmado mediante [Resend](https://resend.com). Configura `RESEND_API_KEY`, `EMAIL_FROM` y `NEXT_PUBLIC_APP_URL` con la URL pública del sitio para que el enlace funcione fuera del equipo local.

Sin `RESEND_API_KEY`, el endpoint registra el enlace únicamente en la consola del servidor; la interfaz no muestra enlaces de prueba. Para entregar correos a cualquier destinatario, verifica un dominio en **Resend → Domains** y usa un remitente de ese dominio. El remitente de pruebas `onboarding@resend.dev` solo entrega al correo propietario de la cuenta Resend.

---

## 🗄️ Configurar Supabase

1. Crea un proyecto en [Supabase](https://supabase.com).
2. Abre **SQL Editor** y ejecuta el contenido de [`supabase/schema.sql`](supabase/schema.sql) si es un proyecto nuevo.
3. Si el proyecto ya existe, ejecuta solo las migraciones pendientes, por ejemplo [`supabase/migrations/20261202_resenas.sql`](supabase/migrations/20261202_resenas.sql) para habilitar las reseñas.
4. Copia la URL y la *publishable key* desde **Project Settings → API**.
5. Copia la *service role key* (solo para el servidor).
6. Rellena `.env.local`.
7. (Opcional) Carga el catálogo demo:

```bash
npm run seed
```

El seed es idempotente y crea roles, categorías, productos, las cuentas demo y proveedores salvadoreños. No crea ventas ni reseñas: ambas se generan con el uso real de la tienda.

### Modos de datos

| Configuración | Comportamiento |
| --- | --- |
| Sin Supabase | Catálogo, pedidos y dashboard usan datos demo locales. Las reseñas se muestran vacías. |
| Solo claves públicas | Lectura del catálogo desde Supabase; registro/checkout responden en modo demo si RLS bloquea escrituras. |
| Con service role | Registro, login, recuperación de contraseña, checkout, pedidos, inventario y reseñas se persisten en Supabase. |

El modo demo se indica con etiquetas en la UI. Los cambios realizados en las pantallas de administración sin conexión se mantienen solo en memoria de la sesión y se informan como tal.

---

## 🧱 Estructura

```text
app/
  (tienda)/            # Storefront: home, catálogo, producto, carrito, cuenta, contacto
  (auth)/              # Login, registro, recuperar, enviado y restablecer
  admin/               # Dashboard, productos, ventas e inventario
  api/                 # Route Handlers
components/
  admin/               # Shell y vistas del panel
  auth/                # Formularios de sesión y recuperación
  brand/               # Logo y mascota de la marca
  cart/                # Provider, drawer y checkout
  products/            # Cards, catálogo, compra y reseñas
  shop/                # Header, footer, hero, newsletter, contacto
  ui/                  # Iconos, rating y utilidades visuales
lib/
  auth.ts              # Sesión, hash scrypt y tokens de recuperación
  catalog.ts           # Acceso a Supabase + fallback demo + reseñas
  data/demo.ts         # Catálogo, pedidos y métricas demo
  email.ts             # Envío de correos con Resend
  format.ts            # Precios, fechas (es-SV), slugs, iniciales
  supabase.ts          # Clientes público y service role
  types.ts             # Tipos compartidos
supabase/
  schema.sql           # Esquema completo, RLS, triggers e índices
  migrations/          # Migraciones incrementales (reseñas)
scripts/seed.mjs       # Seed del catálogo
public/                # Imágenes locales de productos y marca
```

### Rutas principales

| Ruta | Descripción |
| --- | --- |
| `/` | Home |
| `/productos` | Catálogo con filtros |
| `/productos/[slug]` | Detalle del producto y reseñas |
| `/carrito` | Checkout |
| `/login`, `/registro` | Autenticación |
| `/recuperar`, `/recuperar/enviado` | Solicitud y confirmación de recuperación |
| `/restablecer?token=…` | Nueva contraseña |
| `/cuenta` | Cuenta del cliente |
| `/contacto` | Contacto, FAQ, términos y privacidad |
| `/admin` | Dashboard |
| `/admin/productos` | Catálogo administrativo |
| `/admin/ventas` | Pedidos |
| `/admin/inventario` | Inventario |

### API

| Método | Endpoint | Uso |
| --- | --- | --- |
| `GET` | `/api/productos?q=&limit=` | Búsqueda y sugerencias del header |
| `POST` | `/api/auth/login` | Inicio de sesión |
| `POST` | `/api/auth/register` | Registro con rol Cliente |
| `POST` | `/api/auth/logout` | Cierre de sesión |
| `POST` | `/api/auth/forgot-password` | Genera y envía el enlace de recuperación |
| `POST` | `/api/auth/reset-password` | Valida el token y actualiza la contraseña |
| `POST` | `/api/checkout` | Validación de carrito, stock, cupón y creación de pedido |
| `POST` | `/api/resenas` | Publica una reseña de un cliente registrado |
| `GET` | `/api/admin/sync-pixabay` | Busca imágenes en Pixabay para el panel |
| `POST` | `/api/newsletter` | Suscripción |
| `POST` | `/api/contacto` | Formulario de contacto |

---

## 🔐 Seguridad

- Sesión en cookie `HttpOnly`, `SameSite=Lax`, `Secure` en producción, firmada con HMAC-SHA256.
- Contraseñas nuevas con `scrypt` y sal aleatoria. Se mantiene compatibilidad de lectura con valores legados en texto plano del esquema original.
- Los enlaces de recuperación incluyen usuario, correo, huella de la contraseña actual y expiración de 30 minutos. Cambiar la contraseña invalida el enlace.
- La service role key solo se usa en Route Handlers del servidor.
- RLS activo en todas las tablas. `categoria`, `producto` y las reseñas activas tienen lectura pública; el resto se consulta desde el servidor.
- Las reseñas exigen sesión iniciada y un producto existente; un usuario solo puede reseñar una vez cada producto.
- La autorización del panel es de demostración: cualquier visitante puede ver `/admin` en modo lectura/demo. Para producción, protege `/admin` con un middleware de rol y políticas de acceso más estrictas.

---

## ☁️ Despliegue en Vercel

1. Sube el repositorio a GitHub.
2. Importa el proyecto en [Vercel](https://vercel.com/new).
3. Agrega las variables de entorno:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `AUTH_SECRET`
   - `NEXT_PUBLIC_APP_URL`
   - `RESEND_API_KEY`
   - `EMAIL_FROM`
   - `PIXABAY_API_KEY` (opcional)
4. Deploy. Vercel detecta Next.js automáticamente.

También puedes desplegar por CLI:

```bash
npm i -g vercel
vercel
vercel --prod
```

Antes de desplegar, verifica el build local:

```bash
npm run build
npm run lint
```

---

## 📜 Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run start` | Servidor de producción |
| `npm run lint` | ESLint |
| `npm run seed` | Carga roles, categorías, productos y usuarios demo en Supabase |

---

## 🎨 Créditos

- Fotografías de producto: [Unsplash](https://unsplash.com) (uso demostrativo, descargadas localmente).
- Búsqueda de imágenes del panel: [Pixabay](https://pixabay.com).
- Tipografías: [Manrope](https://fonts.google.com/specimen/Manrope) y [Fraunces](https://fonts.google.com/specimen/Fraunces) vía `next/font`.
- Iconografía: SVG propios en `components/ui/icons.tsx`.

Hecho con cuidado para acercar la salud al día a día.
