# Grain Consulting app

Proyecto propio (TanStack Start + React + Vite + Supabase). No depende de
ningún generador ni plataforma de código: el código es la única fuente de
verdad.

## Reglas

- **Historial de git.** No reescribas el historial publicado: nada de
  force-push, ni rebase/amend/squash de commits que ya están en `main`.
  Mantén `main` siempre en estado funcional.
- **Base de datos.** No agregues ni edites `supabase/migrations/` ni
  `drizzle/` a mano sin avisar: el esquema se cambia con una migración
  nueva y se revisa antes de aplicarla. La tabla `diagnosticos` y
  `user_roles` ya existen en Supabase; no las recrees.
- **Archivos generados.** No edites a mano un archivo cuya cabecera diga
  que es generado automáticamente (`src/routeTree.gen.ts`, tipos de
  Supabase, etc.): se regeneran con el build.
- **Secretos.** Nunca pongas valores secretos en el repo. Van en variables
  de entorno (local: `.env`, nunca commiteado; producción: Vercel →
  Environment Variables). Las llamadas con llaves de servidor quedan del
  lado del servidor, nunca en el código del navegador.
- **IA.** La prediagnosis es 100% basada en reglas
  (`src/lib/diagnostico.functions.ts`, `prediagnosticoReglas`), sin modelo
  ni gateway externo. Si algún día se agrega IA opcional, será vía
  `OPENAI_API_KEY` y debe seguir funcionando sin ella.

## Cómo funciona

- Diagnostic submissions go through `enviarDiagnostico` server fn (validation, honeypot, 3/day per email limit, prediagnosis por reglas) — keeps AI calls and admin writes server-side.
- `/admin` uses inline login and RLS via `has_role(admin)`; the first account created becomes admin via DB trigger.
- PDFs are generated client-side with jsPDF (`src/lib/pdf.ts`) from the stored prediagnosis text.
- Editable business settings (contact, prices, pilots, email delay, Cal.com link, site URL) live in `src/lib/grain-data.ts`.
- All copy is bilingual through `useT()` from `src/lib/i18n.tsx`; legal pages stay in Spanish.
- After a request, `src/lib/notificaciones.server.ts` schedules the client email with Resend, notifies Grain and posts the row to the Google Sheet (Apps Script in `docs/google-sheets-webhook.gs`). Secrets: `RESEND_API_KEY`, `RESEND_FROM`, `SHEETS_WEBHOOK_URL`.
- Deploy: Vercel, proyecto `grain-loss-detective`, preset TanStack Start. Variables de entorno en Vercel: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `RESEND_FROM`, `SHEETS_WEBHOOK_URL`.
