# Captación: a dónde van los datos del formulario

> **Proyecto Supabase vigente: `wkukkogitcebvdfzojmc`** (grain-consulting, bajo la
> cuenta de Grain), en `https://wkukkogitcebvdfzojmc.supabase.co`.
> Quedaron abandonados `zryaeeybtqecjialqrde` y `asdzcrqhenrniqcdrryj` (el de
> Lovable). Nada debe apuntar a esos dos; si aparecen más abajo es solo contando
> la historia de un bug.

Este documento explica el flujo completo, qué se arregló el 30-nov-2026 y qué
hay que configurar para que funcione.

## El flujo

```
Formulario (paso 3)
   └─> enviarDiagnostico()            src/lib/diagnostico.functions.ts
         ├─ 1. Base de datos          tabla public.diagnosticos en Supabase
         ├─ 2. Hoja de prospectos     SHEETS_WEBHOOK_URL (Apps Script)
         ├─ 3. Correo a Grain         RESEND_API_KEY (opcional)
         └─> Confirmación con folio visible para la persona
```

**Regla: ningún lead se pierde en silencio.** Si la base de datos falla, se usa
la hoja de cálculo y la persona recibe confirmación igual. Solo si *todas* las
vías fallan se le dice la verdad y se le ofrece WhatsApp.

## Qué estaba roto (bug del 30-nov-2026)

1. **El insert nunca ocurría.** `client.server.ts` exigía
   `SUPABASE_SERVICE_ROLE_KEY` y lanzaba excepción si faltaba. Esa variable no
   estaba configurada. El `throw` no estaba capturado, así que el handler
   reventaba antes de guardar.
2. **El mensaje al usuario era engañoso.** La excepción caía en el `catch`
   genérico del formulario, que mostraba *"Revisa que tus datos estén completos
   e inténtalo de nuevo"*. La persona había llenado todo bien, creía que se
   había equivocado, y abandonaba. El lead se perdía sin rastro.
3. **Apuntaba al proyecto equivocado.** `.env` y `supabase/config.toml` usaban
   el proyecto viejo de Lovable (`asdzcrqhenrniqcdrryj`).
4. **Sin respaldo.** Si Supabase fallaba, no había segunda vía.
5. **`.env` estaba en git**, con las llaves dentro.

## Qué se arregló

- `clienteServidor()` ya **no lanza excepción**: devuelve `null` y quien llama
  decide. Usa la service role key si existe y, si no, la publishable.
- Migración `0002_captacion_insert_anonimo.sql`: política RLS que permite
  **INSERT** público en `diagnosticos` (leer sigue siendo solo de admin), más
  dos funciones `SECURITY DEFINER` para el rate limit y para guardar el
  prediagnóstico sin abrir `UPDATE` a nadie.
- Respaldo a hoja de cálculo cuando la base de datos falla, con marca visible
  en el renglón para que se sepa que es el único registro.
- Confirmación con **folio** visible, que es la prueba de que quedó registrado.
- Mensajes de error honestos: una falla de servidor ya no se le achaca al
  usuario.
- `.env` fuera de git, con `.env.example` documentado.

## Qué hay que configurar

### 1. Correr la migración en Supabase (una vez)

Supabase → proyecto **grain-consulting** (`wkukkogitcebvdfzojmc`) → SQL Editor → pega y corre el
contenido de `drizzle/migrations/0002_captacion_insert_anonimo.sql`.

### 2. Variables en Vercel

Proyecto `grain-loss-detective` → Settings → Environment Variables. Para
**Production, Preview y Development**:

| Variable | Valor | Obligatoria |
|---|---|---|
| `SUPABASE_URL` | `https://wkukkogitcebvdfzojmc.supabase.co` | sí |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase → Settings → API → anon/publishable | sí |
| `VITE_SUPABASE_URL` | igual que `SUPABASE_URL` | sí |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | igual que la publishable | sí |
| `SHEETS_WEBHOOK_URL` | URL `/exec` del Apps Script | recomendada |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API → service_role | opcional |
| `RESEND_API_KEY` | resend.com | opcional |

Después de guardarlas hay que **volver a desplegar** para que las tome.

### 3. Notificación cuando llega una solicitud

La vía más simple, sin llaves ni dominio verificado:

1. Instala el Apps Script siguiendo `docs/google-sheets-webhook.gs` (5 min) y
   pon su URL en `SHEETS_WEBHOOK_URL`.
2. En la hoja: **Herramientas → Reglas de notificación → Notificarme cuando se
   hagan cambios → Al instante**. Google te manda el correo; no hace falta
   configurar nada más del lado de Grain.

Alternativa dentro de Supabase: Database → Webhooks, con un webhook de `INSERT`
sobre `diagnosticos`.

## Probar de punta a punta

Cualquier solicitud cuyo **nombre, negocio o correo** contenga `PRUEBA-GRAIN`
se guarda con `es_prueba = true`, no dispara el correo de prediagnóstico al
cliente y queda marcada en la hoja.

1. Llena el formulario en producción con negocio `PRUEBA-GRAIN` y un correo
   tuyo (por ejemplo `tu+pruebagrain@gmail.com`).
2. Verifica que aparece el folio en la pantalla de confirmación.
3. Confirma la fila en Supabase y el renglón en la hoja.
4. Bórrala:

```sql
-- Ver primero qué se va a borrar
SELECT id, fecha, nombre, negocio, correo FROM public.diagnosticos WHERE es_prueba = true;

-- Borrar
DELETE FROM public.diagnosticos WHERE es_prueba = true;
```

## Dónde ver las solicitudes

- **Supabase** → Table Editor → `diagnosticos`.
- **Hoja de prospectos**, si `SHEETS_WEBHOOK_URL` está configurada.
- **`/admin`** en el sitio, con la cuenta admin (el primer usuario registrado
  queda como admin por el trigger `assign_first_admin`).
