import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const schema = z.object({
  nombre: z.string().trim().min(2).max(100),
  negocio: z.string().trim().min(2).max(120),
  correo: z.string().trim().email().max(255),
  whatsapp: z.string().trim().max(30).optional().default(""),
  giro: z.string().trim().max(60),
  sucursales: z.string().trim().max(30),
  registro_ventas: z.string().trim().max(60),
  preocupaciones: z.array(z.string().max(60)).max(6),
  detalle: z.string().trim().max(500).optional().default(""),
  acepta: z.literal(true),
  website: z.string().max(0).optional().default(""), // honeypot
  startedAt: z.number(),
  idioma: z.enum(["es", "en"]).optional().default("es"),
});

const SYSTEM = `Eres consultor senior de Grain Consulting, especialista en operación y rentabilidad de restaurantes y franquicias en México. Con SOLO las respuestas del cliente, redacta un prediagnóstico en español de México, cálido, directo y profesional, de máximo una página, con esta estructura:
1) Lo que entendemos de tu negocio (2-3 líneas con sus respuestas).
2) Dónde probablemente se está yendo el dinero (2-3 fugas probables según sus preocupaciones, cada una con por qué suele pasar).
3) Qué mediríamos primero y con qué datos (según cómo registra sus ventas).
4) Qué recibirías en el diagnóstico de 30 días.
5) Siguiente paso: una llamada de 20 minutos.
Reglas: no inventes cifras, porcentajes ni montos de su negocio; no prometas resultados; si falta información, dilo como pregunta para la llamada; no menciones que eres una IA en el cuerpo del texto.
Formato: texto plano. Usa como encabezados exactamente "1) Lo que entendemos de tu negocio", "2) Dónde probablemente se está yendo el dinero", "3) Qué mediríamos primero", "4) Qué recibirías en el diagnóstico de 30 días", "5) Siguiente paso". Sin markdown, sin asteriscos, sin saludo ni firma.`;

const SYSTEM_EN = `You are a senior consultant at Grain Consulting, a specialist in restaurant and franchise operations and profitability. Using ONLY the client's answers, write a pre-diagnosis in clear, warm, direct and professional English, one page at most, with this structure:
1) What we understand about your business (2-3 lines from their answers).
2) Where the money is probably going (2-3 likely leaks based on their concerns, each with why it usually happens).
3) What we would measure first and with which data (based on how they track sales).
4) What you would get in the 30-day diagnosis.
5) Next step: a 20-minute call.
Rules: do not invent figures, percentages or amounts about their business; do not promise results; if information is missing, phrase it as a question for the call; do not mention that you are an AI in the body of the text.
Format: plain text. Use exactly these headings: "1) What we understand about your business", "2) Where the money is probably going", "3) What we would measure first", "4) What you would get in the 30-day diagnosis", "5) Next step". No markdown, no asterisks, no greeting or signature.`;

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
        registro_ventas: data.registro_ventas, preocupaciones: data.preocupaciones, detalle: data.detalle || null,
      })
      .select("id, fecha")
      .single();
    if (error || !row) {
      console.error("insert diagnostico", error);
      return { ok: false as const, error: "No pudimos guardar tu solicitud. Inténtalo de nuevo." };
    }

    let texto = "";
    try {
      const { generateResponse } = await import("@lovable.dev/ai-gateway");
      const res = await generateResponse({
        model: "openai/gpt-6-astra",
        instructions: data.idioma === "en" ? SYSTEM_EN : SYSTEM,
        input: `Respuestas del cliente:
Nombre: ${data.nombre}
Negocio: ${data.negocio}
Giro: ${data.giro}
Número de sucursales: ${data.sucursales}
Cómo registra sus ventas: ${data.registro_ventas}
Qué le preocupa: ${data.preocupaciones.join(", ") || "No indicó"}
Comentario libre: ${data.detalle || "Sin comentario"}`,
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const out = (res as any).output as Array<{ type: string; content?: Array<{ type: string; text?: string }> }>;
      texto = (out ?? [])
        .flatMap((o) => (o.type === "message" ? (o.content ?? []) : []))
        .filter((c) => c.type === "output_text")
        .map((c) => c.text ?? "")
        .join("\n")
        .trim();
    } catch (e) {
      console.error("prediagnostico IA", e);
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
