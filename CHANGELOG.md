# Cambios

Un solo repo, una sola fuente de verdad: `emilianobermudez19/grain-loss-detective`, rama `main`. Nada de zips.

## 2026-11-30 (3) — Título de la página

El `<title>` de la home era "Grain Consulting · Cuánto dinero pierde tu negocio
y dónde". Ahora es solo **"Grain Consulting"**, igual que el que ya definía la
ruta raíz en `__root.tsx`: la home lo sobreescribía con el tagline.

El tagline sigue en `description` y `og:description` de `__root.tsx`, que es
donde corresponde describir, y el `og:title` de la home ("Grain Consulting ·
Directo al grano") no se tocó: eso es lo que se ve al compartir el enlace, no
la pestaña del navegador.

Las páginas legales y el panel conservan su título descriptivo
("Aviso de privacidad · Grain Consulting", etc.) para que la pestaña y el
resultado de búsqueda digan de qué página se trata.

## 2026-11-30 (2) — Migración al proyecto Supabase nuevo

El proyecto de Supabase vigente ahora es **grain-consulting `wkukkogitcebvdfzojmc`**,
bajo la cuenta de Grain. Quedan abandonados `zryaeeybtqecjialqrde` y el de
Lovable `asdzcrqhenrniqcdrryj`: nada en el repo debe apuntar a ellos.

- `supabase/config.toml`: `project_id` al proyecto nuevo.
- `.env.example`: URLs y `project_id` al proyecto nuevo, para que la plantilla
  no siga enseñando el ref viejo.
- `docs/captacion.md`: la tabla de variables de Vercel daba la URL del proyecto
  viejo, que era una instrucción activa equivocada. Corregida, y se agregó
  arriba una nota que dice cuál es el proyecto vigente y cuáles están
  abandonados. Las menciones al ref viejo que quedan en este archivo y en el
  CHANGELOG son solo el relato del bug del 30-nov, no configuración.
- El `.env` local (fuera de git) quedó apuntando al proyecto nuevo. La llave
  publishable se escribe a mano desde el dashboard; no se guarda en el repo.
  No se agregó `SUPABASE_SERVICE_ROLE_KEY` en local: el código cae a la
  publishable con la política de INSERT anónimo de la migración 0002, así el
  entorno local se parece a lo que ve un visitante.

Nota de nombres: la llave va en `SUPABASE_PUBLISHABLE_KEY` y
`VITE_SUPABASE_PUBLISHABLE_KEY`, que es lo que lee el código. Supabase la
llama "publishable" en el dashboard nuevo y "anon" en el viejo; es la misma
llave, pero el nombre de la variable tiene que coincidir con el del código.

## 2026-11-30 — Auditoría de captación, voz de equipo y legales

Commit base: `9448fd5`.

### Captación: el formulario no guardaba nada (arreglado)

Tres fallos encadenados hacían que cada solicitud se perdiera:

1. **El insert nunca ocurría.** `client.server.ts` exigía `SUPABASE_SERVICE_ROLE_KEY`
   y lanzaba excepción si faltaba. Esa variable no estaba configurada, y el
   `throw` no estaba capturado: el handler reventaba antes de escribir.
2. **El mensaje al usuario era engañoso.** La excepción caía en el `catch`
   genérico del formulario, que decía *"Revisa que tus datos estén completos e
   inténtalo de nuevo"*. La persona había llenado todo bien, creía que se había
   equivocado, y abandonaba.
3. **Apuntaba al proyecto Supabase equivocado**: `asdzcrqhenrniqcdrryj` (el
   viejo de Lovable) en lugar de grain-consulting (`zryaeeybtqecjialqrde`).

Arreglos:

- `clienteServidor()` ya no lanza excepción: devuelve `null` y quien llama
  decide. Usa `SUPABASE_SERVICE_ROLE_KEY` si existe y, si no, cae a
  `SUPABASE_PUBLISHABLE_KEY`, que sí está configurada.
- Migración `0002_captacion_insert_anonimo.sql`: política RLS que permite
  INSERT público en `diagnosticos` (leer sigue siendo solo de admin), y dos
  funciones `SECURITY DEFINER` para el rate limit y para guardar el
  prediagnóstico sin abrir UPDATE a nadie. Columna `es_prueba` para poder
  marcar y borrar registros de prueba.
- **Ningún lead se pierde en silencio**: si la base de datos falla, se usa el
  respaldo (hoja de prospectos / correo) y la persona recibe confirmación
  igual. El renglón de respaldo queda marcado como único registro. Solo si
  todas las vías fallan se le dice la verdad y se le ofrece WhatsApp.
- **Confirmación con folio visible**, que es la prueba de que quedó guardado.
- Mensajes de error honestos: una falla de servidor ya no se le achaca a los
  datos del usuario.
- `supabase/config.toml` corregido al proyecto grain-consulting.
- `.env` **fuera de git** (estaba trackeado desde `bea7995`), con
  `.env.example` documentado.
- Flujo, configuración y prueba documentados en `docs/captacion.md`.

### Voz de equipo

- Todo el sitio habla en plural. Se eliminó la primera persona del singular
  ("te contacto", "I'll reach out") del formulario y la confirmación.
- Emiliano Bermúdez se mantiene como fundador y quien lleva cada proyecto.
- Se quitó "con apoyo puntual de especialistas", que insinuaba un equipo que no
  está nombrado. No se inventó ningún nombre, foto, cargo ni biografía.
- El contacto es el formulario y el WhatsApp de Grain.

### Aviso de privacidad y términos

- **Nunca se publica domicilio.** `RESPONSABLE.domicilio` (que traía el
  placeholder `[domicilio fiscal o de oficina]` a la vista) se reemplazó por
  `RESPONSABLE.ubicacion = "Ciudad de México, México"`. El medio para ejercer
  derechos ARCO es el correo y el WhatsApp de Grain.
- Aviso de privacidad: nueva sección **5.1 Confidencialidad y NDA**.
- Términos: la sección "Piloto" se reemplazó por **"3. El Diagnóstico
  Completo"**: gratis, una semana desde que llegan los datos, con datos reales
  trazados a su fuente, entregable en pesos y 3 acciones, y sin garantía de
  ahorro ni resultado específico.
- Nueva ruta **`/terminos`**, que redirige (301) a `/terminos-y-condiciones`
  para no mantener dos copias del mismo texto.

### Ejemplos, testimonios y FAQ

- No había testimonios en el sitio: no hubo ninguno que quitar, y no se agregó.
- Los 2 ejemplos (restaurante y PYME) se mantienen, marcados como datos
  ficticios.
- **FAQ reducido a las 5 preguntas relevantes**: cuánto cuesta, qué datos
  necesitamos, si firmamos confidencialidad, cuánto tarda y si hay que cambiar
  de sistema. Se quitaron las de pentest/SOC 2 y la de datos faltantes.

### Visual y confianza

- **Calculadora ya no arranca en $0.** `CountUp` renderizaba `format(0)`
  mientras el elemento no entraba al viewport (y en SSR), así que los montos
  salían en cero aunque los campos dijeran otra cosa. Nueva prop `immediate`
  para los valores que el usuario controla.
- **El contador de pilotos no queda obsoleto.** `PILOTOS` tenía el mes escrito
  a mano ("diciembre"). Ahora `pilotos()` calcula el mes real en cada render y
  los lugares se reponen cada mes; para cerrar lugares del mes en curso se
  agrega un renglón en `PILOTOS_TOMADOS`.
- **CTA "Haz tu diagnóstico" visible en móvil y desktop**: ocupa el ancho
  completo en móvil (antes se apretaba y se cortaba el texto) y el botón del
  header muestra el texto completo en cuanto hay espacio.
- **Diagnóstico Completo como un solo paquete**: nuevo bloque en la sección de
  diagnóstico con una semana, gratis, los tres frentes (procesos, adopción de
  IA, entendimiento de datos) y el entregable en pesos con 3 acciones. Se
  unificó el nombre en todo el sitio; antes convivían "diagnóstico a fondo" y
  "llamada de 20 minutos", que parecían servicios distintos.

### Sin cambios

No se tocaron precios, no se agregó Resend ni cobros, y no se crearon secciones
nuevas más allá del paquete que se pidió.

### Verificación

- `tsc --noEmit`: 0 errores.
- `vitest run`: 1 archivo, 1 test, pasa.
- Build de Vite: no se pudo correr en el entorno de trabajo (los `node_modules`
  están compilados para macOS y `lightningcss` no carga en Linux). Queda
  pendiente correr `bun run build` en la Mac.
