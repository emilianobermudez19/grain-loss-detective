# Grain Consulting

Sitio de Grain Consulting: cuánto dinero pierde tu negocio y dónde.

Stack: TanStack Start + React 19 + Vite + Tailwind CSS 4 + Supabase.
Desplegable en Vercel (preset TanStack Start).

## Configuración

- **Datos del negocio** (contacto, precios, pilotos, horas para el correo, Cal.com, dominio): `src/lib/grain-data.ts`.
- **Secretos** (en Vercel → Environment Variables):
  - `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY`: proyecto Supabase de Grain.
  - `SUPABASE_SERVICE_ROLE_KEY`: solo servidor, para guardar diagnósticos.
  - `RESEND_API_KEY`: envío de correos con [Resend](https://resend.com).
  - `RESEND_FROM`: remitente con dominio verificado en Resend, por ejemplo `Grain Consulting <hola@tudominio.mx>`.
  - `SHEETS_WEBHOOK_URL`: URL de la aplicación web de Apps Script que agrega cada solicitud a la hoja de prospectos. Instrucciones en `docs/google-sheets-webhook.gs`.
- **Analítica** (en `.env`, son IDs públicos): `VITE_GA4_ID`, `VITE_GTM_ID`, `VITE_CLARITY_ID`, `VITE_META_PIXEL_ID`.

## Desarrollo

```sh
bun install
bun run dev
```

## Deploy

```sh
bun run build
```

El proyecto se despliega en Vercel desde GitHub (`main`). Las variables de
entorno se configuran en Vercel → Environment Variables, nunca en el repo.
