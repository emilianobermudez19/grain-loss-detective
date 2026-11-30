import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  DOLORES,
  GIROS,
  REGISTROS,
  SUCURSALES,
  USA_IA,
  labelOf,
  recomendacion,
  type DolorId,
} from "./grain-data";

const schema = z.object({
  nombre: z.string().trim().min(2).max(100),
  negocio: z.string().trim().min(2).max(120),
  correo: z.string().trim().email().max(255),
  whatsapp: z.string().trim().max(30).optional().default(""),
  giro: z.string().trim().max(60),
  sucursales: z.string().trim().max(60),
  registro_ventas: z.string().trim().max(60),
  usa_ia: z.string().trim().max(20).optional().default(""),
  proceso_dolor: z.string().trim().max(40).optional().default(""),
  preocupaciones: z.array(z.string().max(60)).max(6),
  detalle: z.string().trim().max(500).optional().default(""),
  prediagnostico_texto: z.string().optional().default(""),
  acepta: z.literal(true),
  website: z.string().max(0).optional().default(""), // honeypot
  startedAt: z.number(),
  idioma: z.enum(["es", "en"]).optional().default("es"),
});

const schemaPreview = z.object({
  giro: z.string().trim().max(60),
  sucursales: z.string().trim().max(60),
  registro_ventas: z.string().trim().max(60),
  usa_ia: z.string().trim().max(20).optional().default(""),
  proceso_dolor: z.string().trim().max(40).optional().default(""),
  preocupaciones: z.array(z.string().max(60)).max(6),
  detalle: z.string().trim().max(500).optional().default(""),
  idioma: z.enum(["es", "en"]).optional().default("es"),
});

// El formulario envía las preocupaciones como títulos en español
// ("Se pierde dinero y no sé dónde"); aquí se mapean de vuelta a sus ids.
function doloresDesdePreocupaciones(preocupaciones: string[]): DolorId[] {
  return DOLORES.filter((d) => preocupaciones.includes(d.titulo.es)).map((d) => d.id);
}

/**
 * Prediagnóstico 100% basado en reglas, a partir de SOLO las respuestas del
 * cliente. No usa ningún modelo de IA ni servicio externo: no inventa cifras,
 * no promete resultados ni fechas, y lo que falta lo deja como pregunta para
 * la llamada del Diagnóstico Completo.
 *
 * TODO: AI opcional futura vía OPENAI_API_KEY, no Lovable. Si algún día se
 * agrega un modelo, debe respetar las mismas reglas anti-alucine de aquí
 * (solo respuestas del cliente, máximo una página, sin cifras inventadas,
 * sin prometer resultados) y seguir funcionando sin llave de IA.
 */
function prediagnosticoReglas(d: {
  giro: string;
  sucursales: string;
  registro_ventas: string;
  usa_ia?: string;
  proceso_dolor?: string;
  preocupaciones: string[];
  detalle?: string;
  idioma?: string;
}): string {
  const lang = d.idioma === "en" ? "en" : "es";
  const dolores = doloresDesdePreocupaciones(d.preocupaciones);
  const lineasRec = recomendacion(
    {
      giro: d.giro,
      sucursales: d.sucursales,
      registro: d.registro_ventas,
      dolores,
      ...(d.usa_ia ? { usa_ia: d.usa_ia } : {}),
      ...(d.proceso_dolor ? { proceso_dolor: d.proceso_dolor } : {}),
    },
    lang,
  );
  const L = (es: string, en: string) => (lang === "es" ? es : en);
  const t = (bi: { es: string; en: string }) => (lang === "es" ? bi.es : bi.en);

  return [
    `1) ${L("Lo que entendemos de tu negocio", "What we understand about your business")}`,
    `- ${labelOf(GIROS, d.giro, lang)} · ${labelOf(SUCURSALES, d.sucursales, lang)} · ${labelOf(REGISTROS, d.registro_ventas, lang)} · IA: ${labelOf(USA_IA, d.usa_ia || "", lang)}.`,
    ...(d.detalle ? [`- ${L("Comentario del dueño", "Owner's note")}: ${d.detalle}`] : []),
    "",
    `2) ${L("Dónde probablemente se está yendo el dinero o clientes", "Where the money or clients are probably slipping away")}`,
    ...dolores.map((id) => {
      const dd = DOLORES.find((x) => x.id === id);
      return `- ${t(dd?.fuga || { es: id, en: id })}: ${t(dd?.solucion || { es: "", en: "" })}`;
    }),
    "",
    `3) ${L("Qué mediríamos primero", "What we would measure first")}`,
    `- ${lineasRec[0] || L("Auditoría inicial con tus registros reales", "Initial audit with your real records")}`,
    "",
    `4) ${L("Qué recibirías en el Diagnóstico Completo", "What you would receive in the Complete Diagnosis")}`,
    `- ${L("Cada número trazado a su fuente, 3 acciones concretas y reglas claras donde la persona decide.", "Every figure traced to its source, 3 concrete actions, and clear rules where people decide.")}`,
    "",
    `5) ${L("Siguiente paso", "Next step")}`,
    `- ${L("Una llamada corta con nosotros para arrancar tu Diagnóstico Completo gratis: una semana con tus datos reales.", "A short call with us to start your free Complete Diagnosis: one week with your real data.")}`,
  ].join("\n");
}

export const generarPrediagnosticoTexto = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => schemaPreview.parse(d))
  .handler(async ({ data }) => {
    const texto = prediagnosticoReglas(data);
    return { ok: true as const, texto };
  });

/**
 * Marca de registro de prueba. Sirve para validar la captación de punta a
 * punta sin contaminar los prospectos reales: la fila queda con es_prueba=true
 * y se puede borrar con un solo DELETE. Ver docs/captacion.md.
 */
const MARCA_PRUEBA = "PRUEBA-GRAIN";
const esRegistroDePrueba = (d: { nombre: string; negocio: string; correo: string }) =>
  [d.nombre, d.negocio, d.correo].some((v) => v.toUpperCase().includes(MARCA_PRUEBA));

/**
 * Guarda la solicitud y avisa a Grain.
 *
 * Regla: NINGÚN lead se pierde en silencio. Si la base de datos falla, se
 * intenta el respaldo (hoja de cálculo / correo) y el usuario recibe
 * confirmación igual. Solo si TODAS las vías fallan se le dice la verdad y se
 * le ofrece WhatsApp.
 *
 * Antes de esto, al faltar SUPABASE_SERVICE_ROLE_KEY el handler lanzaba una
 * excepción no capturada: el usuario veía "revisa tus datos" (mensaje
 * engañoso, sus datos estaban bien) y la solicitud se perdía por completo.
 * Bug de captación, 30-nov-2026.
 */
export const enviarDiagnostico = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => schema.parse(d))
  .handler(async ({ data }) => {
    if (data.website) return { ok: false as const, error: "No pudimos procesar la solicitud." };
    if (Date.now() - data.startedAt < 4000) {
      return { ok: false as const, error: "Tómate un momento para revisar tus datos y vuelve a enviar." };
    }

    const correo = data.correo.toLowerCase();
    const prueba = esRegistroDePrueba({ nombre: data.nombre, negocio: data.negocio, correo });

    // El texto llega ya generado en el paso anterior; si viene vacío se
    // reconstruye con las mismas reglas (sin IA, sin servicio externo).
    const texto = data.prediagnostico_texto?.trim() || prediagnosticoReglas(data);

    let id = "";
    let fecha = new Date().toISOString();
    let guardadoEnBd = false;
    let detalleFalloBd = "";

    // ── 1. Base de datos ──────────────────────────────────────────────────
    try {
      const { clienteServidor } = await import("@/integrations/supabase/client.server");
      const conn = clienteServidor();

      if (!conn) {
        detalleFalloBd = "Supabase sin configurar (falta SUPABASE_URL y/o una llave)";
      } else {
        // Rate limit: 3 solicitudes por correo cada 24 h. Va por RPC para no
        // necesitar permiso de lectura. Si la función no existe todavía, no
        // bloqueamos el envío: el honeypot y el tiempo mínimo ya filtran bots.
        if (!prueba) {
          try {
            const { data: n, error: errRpc } = await conn.client.rpc("contar_solicitudes_recientes", {
              _correo: correo,
              _horas: 24,
            });
            if (!errRpc && typeof n === "number" && n >= 3) {
              return {
                ok: false as const,
                error: "Ya recibimos 3 solicitudes de este correo hoy. Escríbenos por WhatsApp y lo vemos directo.",
              };
            }
          } catch (e) {
            console.warn("rate limit no disponible, continuando", e);
          }
        }

        const { data: row, error } = await conn.client
          .from("diagnosticos")
          .insert({
            nombre: data.nombre, negocio: data.negocio, correo,
            whatsapp: data.whatsapp || null, giro: data.giro, sucursales: data.sucursales,
            registro_ventas: data.registro_ventas, usa_ia: data.usa_ia || null,
            proceso_dolor: data.proceso_dolor || null, preocupaciones: data.preocupaciones,
            detalle: data.detalle || null, prediagnostico_texto: texto, es_prueba: prueba,
          })
          .select("id, fecha")
          .single();

        if (error || !row) {
          detalleFalloBd = error?.message || "insert sin fila de respuesta";
          console.error("[captacion] insert diagnosticos falló:", detalleFalloBd);
        } else {
          guardadoEnBd = true;
          id = String(row.id);
          fecha = String(row.fecha);
        }
      }
    } catch (e) {
      detalleFalloBd = e instanceof Error ? e.message : String(e);
      console.error("[captacion] error inesperado en base de datos:", e);
    }

    // ── 2. Respaldo y aviso a Grain (hoja de cálculo / correo) ────────────
    // Se intenta SIEMPRE, también cuando la base de datos funcionó. Si la base
    // falló, esto es lo único que salva el lead.
    let avisado = false;
    try {
      const { notificarSolicitud } = await import("./notificaciones.server");
      const res = await notificarSolicitud({
        id: id || `sin-id-${Date.now()}`, fecha, nombre: data.nombre, negocio: data.negocio, correo,
        whatsapp: data.whatsapp, giro: data.giro, sucursales: data.sucursales, registro_ventas: data.registro_ventas,
        preocupaciones: data.preocupaciones, detalle: data.detalle, idioma: data.idioma, texto,
        prueba, guardadoEnBd,
      });
      avisado = res.algunoFuncionó;
    } catch (e) {
      console.error("[captacion] notificaciones falló:", e);
    }

    // ── 3. Nada funcionó: decirlo de frente, no fingir que se guardó ──────
    if (!guardadoEnBd && !avisado) {
      console.error("[captacion] SOLICITUD PERDIDA. Sin base de datos ni respaldo.", {
        negocio: data.negocio, correo, detalleFalloBd,
      });
      return {
        ok: false as const,
        error:
          "No pudimos registrar tu solicitud por una falla de nuestro lado, no por tus datos. " +
          "Escríbenos por WhatsApp y la tomamos de inmediato.",
      };
    }

    return {
      ok: true as const,
      id,
      fecha,
      texto,
      // Para que el servidor deje constancia de cómo quedó guardada.
      guardado: guardadoEnBd ? ("base-de-datos" as const) : ("respaldo" as const),
    };
  });
