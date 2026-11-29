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
 * la llamada de diagnóstico a fondo.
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
    `4) ${L("Qué recibirías en el diagnóstico a fondo", "What you would receive in the deep diagnosis")}`,
    `- ${L("Cada número trazado a su fuente, 3 acciones concretas y reglas claras donde la persona decide.", "Every figure traced to its source, 3 concrete actions, and clear rules where people decide.")}`,
    "",
    `5) ${L("Siguiente paso", "Next step")}`,
    `- ${L("Llamada de 20 minutos de diagnóstico a fondo gratis con Emiliano Bermúdez.", "A free 20-minute deep diagnosis call with Emiliano Bermúdez.")}`,
  ].join("\n");
}

export const generarPrediagnosticoTexto = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => schemaPreview.parse(d))
  .handler(async ({ data }) => {
    const texto = prediagnosticoReglas(data);
    return { ok: true as const, texto };
  });

export const enviarDiagnostico = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => schema.parse(d))
  .handler(async ({ data }) => {
    if (data.website) return { ok: false as const, error: "No pudimos procesar la solicitud." };
    if (Date.now() - data.startedAt < 4000) return { ok: false as const, error: "Revisa tus datos e inténtalo de nuevo." };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const { count } = await supabaseAdmin
      .from("diagnosticos")
      .select("id", { count: "exact", head: true })
      .ilike("correo", data.correo)
      .gte("fecha", since);
    if ((count ?? 0) >= 3) {
      return { ok: false as const, error: "Ya recibimos 3 solicitudes de este correo hoy. Escríbenos por WhatsApp si necesitas algo más." };
    }

    const { data: row, error } = await supabaseAdmin
      .from("diagnosticos")
      .insert({
        nombre: data.nombre, negocio: data.negocio, correo: data.correo.toLowerCase(),
        whatsapp: data.whatsapp || null, giro: data.giro, sucursales: data.sucursales,
        registro_ventas: data.registro_ventas, usa_ia: data.usa_ia || null,
        proceso_dolor: data.proceso_dolor || null, preocupaciones: data.preocupaciones, detalle: data.detalle || null,
      })
      .select("id, fecha")
      .single();
    if (error || !row) {
      console.error("insert diagnostico", error);
      return { ok: false as const, error: "No pudimos guardar tu solicitud. Inténtalo de nuevo." };
    }

    // El texto llega ya generado en el paso anterior; si viene vacío se
    // reconstruye con las mismas reglas (sin IA, sin servicio externo).
    let texto = data.prediagnostico_texto?.trim() || "";
    if (!texto) {
      texto = prediagnosticoReglas(data);
    }
    if (texto) await supabaseAdmin.from("diagnosticos").update({ prediagnostico_texto: texto }).eq("id", row.id);

    try {
      const { notificarSolicitud } = await import("./notificaciones.server");
      await notificarSolicitud({
        id: String(row.id), fecha: String(row.fecha), nombre: data.nombre, negocio: data.negocio, correo: data.correo.toLowerCase(),
        whatsapp: data.whatsapp, giro: data.giro, sucursales: data.sucursales, registro_ventas: data.registro_ventas,
        preocupaciones: data.preocupaciones, detalle: data.detalle, idioma: data.idioma, texto,
      });
    } catch (e) {
      console.error("notificaciones", e);
    }

    return { ok: true as const, id: row.id, fecha: row.fecha, texto };
  });
