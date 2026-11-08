# Grain Consulting

Sitio de Grain Consulting: cuánto dinero pierde tu negocio y dónde.

## Configuración

- **Datos del negocio** (contacto, precios, pilotos, horas para el correo, Cal.com, dominio): `src/lib/grain-data.ts`.
- **Secrets** (en Lovable → Secrets):
  - `RESEND_API_KEY`: envío de correos con [Resend](https://resend.com).
  - `RESEND_FROM`: remitente con dominio verificado en Resend, por ejemplo `Grain Consulting <hola@tudominio.mx>`.
  - `SHEETS_WEBHOOK_URL`: URL de la aplicación web de Apps Script que agrega cada solicitud a la hoja de prospectos. Instrucciones en `docs/google-sheets-webhook.gs`.
- **Analítica** (en `.env`, son IDs públicos): `VITE_GA4_ID`, `VITE_GTM_ID`, `VITE_CLARITY_ID`, `VITE_META_PIXEL_ID`.

## Desarrollo

Este proyecto está conectado a Lovable: lo que se sube a `main` se sincroniza con el editor.

```sh
bun install
bun run dev
```
