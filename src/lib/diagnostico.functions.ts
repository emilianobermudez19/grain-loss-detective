import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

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

async function llamarIA(d: {
  giro: string;
  sucursales: string;
  registro_ventas: string;
  usa_ia?: string;
  proceso_dolor?: string;
  preocupaciones: string[];
  detalle?: string;
  idioma?: string;
}) {
  try {
    const { generateResponse } = await import("@lovable.dev/ai-gateway");
    const res = await generateResponse({
      model: "openai/gpt-6-astra",
      instructions: d.idioma === "en" ? SYSTEM_EN : SYSTEM,
      input: `Respuestas del cliente:
Giro: ${d.giro}
Tamaño (sucursales / personas): ${d.sucursales}
Cómo registra sus ventas y conversaciones: ${d.registro_ventas}
¿Ya usan IA o chatbot?: ${d.usa_ia || "No indicó"}
¿Qué proceso duele más?: ${d.proceso_dolor || "No indicó"}
Qué le preocupa: ${d.preocupaciones.join(", ") || "No indicó"}
Comentario libre: ${d.detalle || "Sin comentario"}`,
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const out = (res as any).output as Array<{ type: string; content?: Array<{ type: string; text?: string }> }>;
    return (out ?? [])
      .flatMap((o) => (o.type === "message" ? (o.content ?? []) : []))
      .filter((c) => c.type === "output_text")
      .map((c) => c.text ?? "")
      .join("\n")
      .trim();
  } catch (e) {
    console.error("prediagnostico IA", e);
    return "";
  }
}

export const generarPrediagnosticoTexto = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => schemaPreview.parse(d))
  .handler(async ({ data }) => {
    const texto = await llamarIA(data);
    return { ok: true as const, texto };
  });

const SYSTEM = `Eres consultor senior de Grain Consulting, consultoría de datos, IA y auditoría en México. Primero entendemos los datos y procesos reales de un negocio antes de venderle IA. Con SOLO las respuestas del cliente, redacta un prediagnóstico en español de México, cálido, directo, en lenguaje de dueño (sin jerga como dashboard, KPI, data lake, neurosimbólica, neurosymbolic ni LLM), de máximo una página.

Ramifica el contenido según el perfil del cliente:
- Si es restaurante, cafetería, franquicia de alimentos o bar: enfócate en fuga en pesos (merma por insumo, porciones, margen por platillo, faltantes y comparación entre sucursales).
- Si es PYME y YA usa IA o chatbot (o le preocupa su IA): enfócate en Auditoría de IA de 1 semana con sus conversaciones reales — dónde se equivoca, inventa o promete lo que no puede, qué regla le falta y qué le cuesta.
- Si le preocupa la seguridad o gobernanza de su IA: enfócate en qué datos entran y salen de su IA, quién tiene acceso, qué se guarda y qué pasa cuando falla (auditoría y control operativo de procesos, NO pentesting ni SOC 2).
- Si es PYME y NO usa IA o no sabe: enfócate en qué integrar primero (empezando por el proceso que más duele: servicio al cliente, luego ventas, luego RH, nunca toda la empresa el día 1) y con qué datos arrancar.

Usa esta estructura:
1) Lo que entendemos de tu negocio (2-3 líneas con sus respuestas).
2) Dónde probablemente se está yendo el dinero o qué está fallando (2-3 puntos concretos según su perfil y respuestas).
3) Qué mediríamos primero y con qué datos (según cómo registra hoy sus ventas y conversaciones).
4) Qué recibirías en el diagnóstico a fondo (números trazados a su fuente, 3 acciones concretas y reglas claras donde la persona decide).
5) Siguiente paso: llamada de 20 minutos de diagnóstico a fondo gratis con Emiliano.

Reglas estrictas anti-alucine:
- No inventes cifras, porcentajes ni montos de su negocio.
- No prometas resultados ni fechas exactas.
- Si falta información, dilo como pregunta para la llamada.
- No menciones que eres una IA en el cuerpo del texto.
- Formato: texto plano. Usa como encabezados exactamente "1) Lo que entendemos de tu negocio", "2) Dónde probablemente se está yendo el dinero", "3) Qué mediríamos primero", "4) Qué recibirías en el diagnóstico a fondo", "5) Siguiente paso". Sin markdown, sin asteriscos, sin saludo ni firma.`;

const SYSTEM_EN = `You are a senior consultant at Grain Consulting, a data, AI and audit consultancy in Mexico. We understand a business's real data and processes before selling AI. Using ONLY the client's answers, write a pre-diagnosis in clear, warm, direct, owner-friendly English (no jargon like dashboard, KPI, data lake, neurosymbolic or LLM), one page at most.

Branch the content based on the client's profile:
- If it is a restaurant, coffee shop, food franchise or bar: focus on money leaks in pesos (waste, margin per dish, shortfalls, comparing locations, customer retention).
- If it is an SMB and ALREADY uses AI or a chatbot (or is worried about AI replies): focus on a 1-week AI Audit on real chats — where it errs, invents or overpromises, what clear rule is missing, and what each error costs.
- If concerned about AI safety or governance: focus on what data enters/leaves the AI, who has access, what is stored, and failure protocols (operational audit and process control, NOT pentesting or SOC 2).
- If it is an SMB and does NOT use AI or is not sure: focus on what to integrate first (starting with the most painful process: customer service, then sales, then HR, never the whole company on day 1) and with which data.

Use this structure:
1) What we understand about your business (2-3 lines from their answers).
2) Where the money is probably going or what is failing (2-3 concrete points based on their profile and answers).
3) What we would measure first and with which data (based on how they track operations or conversations today).
4) What you would receive in the deep diagnosis (numbers traced to their source, 3 concrete actions, and clear rules where humans decide).
5) Next step: free 20-minute deep diagnosis call with Emiliano.

Strict anti-hallucination rules:
- Do not invent figures, percentages or amounts about their business.
- Do not promise magic results or exact dates.
- If information is missing, phrase it as a question for the call.
- Do not mention that you are an AI in the body of the text.
- Format: plain text. Use exactly these headings: "1) What we understand about your business", "2) Where the money is probably going", "3) What we would measure first", "4) What you would receive in the deep diagnosis", "5) Next step". No markdown, no asterisks, no greeting or signature.`;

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

    let texto = data.prediagnostico_texto?.trim() || "";
    if (!texto) {
      texto = await llamarIA(data);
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
