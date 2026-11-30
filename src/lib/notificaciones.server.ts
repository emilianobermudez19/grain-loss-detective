/**
 * Server-only notifications after a diagnosis request:
 *  1. Scheduled email to the client with their pre-diagnosis (Resend, `scheduled_at`).
 *  2. Immediate email to Grain with the new lead.
 *  3. A new row in the Google Sheet of prospects (Apps Script web app, see docs/google-sheets-webhook.gs).
 *
 * Secrets (en Vercel → Environment Variables; nada corre si faltan):
 *   RESEND_API_KEY      API key from resend.com
 *   RESEND_FROM         Sender, e.g. "Grain Consulting <hola@tudominio.mx>" (needs a verified domain in Resend).
 *                       Without it we use Resend's test sender, which only delivers to the Resend account owner.
 *   SHEETS_WEBHOOK_URL  URL of the Apps Script web app that appends rows to the prospects sheet
 */
import { CONTACT, EMAIL_DELAY_HOURS } from "./grain-data";

export type Solicitud = {
  id: string;
  fecha: string;
  nombre: string;
  negocio: string;
  correo: string;
  whatsapp: string;
  giro: string;
  sucursales: string;
  registro_ventas: string;
  preocupaciones: string[];
  detalle: string;
  idioma: "es" | "en";
  texto: string;
  /** Registro de prueba: se marca en el aviso para no confundirlo con un prospecto real. */
  prueba?: boolean;
  /** Si la base de datos ya guardó la fila. Si es false, este aviso es el único respaldo. */
  guardadoEnBd?: boolean;
};

/** Qué logró hacer `notificarSolicitud`. `algunoFuncionó` decide si el lead está a salvo. */
export type ResultadoNotificacion = {
  algunoFuncionó: boolean;
  hoja: "ok" | "falló" | "sin-configurar";
  correoGrain: "ok" | "falló" | "sin-configurar";
};

const env = (k: string) => (typeof process !== "undefined" ? process.env[k] : undefined) ?? "";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function htmlPrediagnostico(s: Solicitud) {
  const en = s.idioma === "en";
  const body = s.texto
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) =>
      /^\d\)/.test(l)
        ? `<h3 style="margin:22px 0 6px;font-size:16px;color:#2F7A5C">${esc(l)}</h3>`
        : `<p style="margin:0 0 10px;line-height:1.55">${esc(l)}</p>`,
    )
    .join("");
  const first = esc(s.nombre.split(" ")[0] ?? s.nombre);
  return `<!doctype html><html><body style="margin:0;background:#F6F5EF;font-family:Arial,Helvetica,sans-serif;color:#2E3136">
  <div style="max-width:600px;margin:0 auto;padding:28px 20px">
    <p style="margin:0;font-size:22px;font-weight:800;color:#2F7A5C;letter-spacing:.02em">GRAIN</p>
    <p style="margin:0 0 22px;font-size:10px;letter-spacing:.35em">CONSULTING</p>
    <div style="background:#fff;border:1px solid #E3E3DD;border-radius:12px;padding:26px">
      <p style="margin:0 0 6px;font-size:12px;letter-spacing:.2em;color:#7A7F86">${en ? "PRE-DIAGNOSIS" : "PREDIAGNÓSTICO"}</p>
      <h1 style="margin:0 0 18px;font-size:22px">${en ? "For" : "Para"} ${esc(s.negocio)}</h1>
      <p style="margin:0 0 18px;line-height:1.55">${en ? `Hi ${first}, here is your pre-diagnosis, prepared from your answers.` : `Hola ${first}, aquí está tu prediagnóstico, preparado a partir de tus respuestas.`}</p>
      ${body}
      <div style="margin-top:26px;border-top:2px solid #2F7A5C;padding-top:14px">
        <p style="margin:0;font-weight:bold">${esc(CONTACT.founder)} · ${en ? "Founder" : "Fundador"}, Grain Consulting</p>
        <p style="margin:4px 0 0;font-size:13px">${esc(CONTACT.email)} · WhatsApp ${esc(CONTACT.whatsappLabel)}</p>
      </div>
    </div>
    <p style="margin:18px 0 0;font-size:11px;color:#8A8F96;line-height:1.5">${
      en
        ? "Preliminary pre-diagnosis prepared with the help of AI tools from your answers. The full diagnosis is done with your real data."
        : "Prediagnóstico preliminar elaborado con apoyo de herramientas de IA a partir de tus respuestas. El diagnóstico completo se hace con tus datos reales."
    }</p>
  </div></body></html>`;
}

async function resend(payload: Record<string, unknown>) {
  const key = env("RESEND_API_KEY");
  if (!key) return { skipped: true };
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
  return r.json();
}

/**
 * Agrega la solicitud a la hoja de prospectos. Es la vía de aviso principal
 * porque no necesita llaves secretas: basta la URL del Apps Script
 * (ver docs/google-sheets-webhook.gs) en SHEETS_WEBHOOK_URL.
 */
async function hojaDeCalculo(s: Solicitud): Promise<"ok" | "falló" | "sin-configurar"> {
  const hook = env("SHEETS_WEBHOOK_URL");
  if (!hook) return "sin-configurar";

  const marca = [
    s.prueba ? "REGISTRO DE PRUEBA" : "",
    s.guardadoEnBd === false ? "OJO: no se guardó en la base de datos, este renglón es el único registro" : "",
  ]
    .filter(Boolean)
    .join(" · ");

  try {
    const r = await fetch(hook, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        fecha: s.fecha, negocio: s.negocio, giro: s.giro, sucursales: s.sucursales, contacto: s.nombre,
        whatsapp: s.whatsapp, correo: s.correo, registro: s.registro_ventas,
        preocupaciones: s.preocupaciones.join(", "), detalle: s.detalle, idioma: s.idioma, id: s.id,
        prueba: Boolean(s.prueba), marca,
      }),
    });
    if (!r.ok) throw new Error(`Sheets webhook ${r.status}`);
    return "ok";
  } catch (e) {
    console.error("[notificaciones] hoja de cálculo falló:", e);
    return "falló";
  }
}

/** Correo inmediato a Grain con el prospecto nuevo. Solo si hay RESEND_API_KEY. */
async function correoAGrain(s: Solicitud, from: string): Promise<"ok" | "falló" | "sin-configurar"> {
  if (!env("RESEND_API_KEY")) return "sin-configurar";
  const alerta = s.guardadoEnBd === false
    ? `<p style="background:#FFF4E5;border-left:4px solid #D97706;padding:10px;margin:0 0 14px">
         <b>Atención:</b> esta solicitud NO quedó guardada en la base de datos. Este correo es el único registro.
       </p>`
    : "";
  try {
    await resend({
      from,
      to: [CONTACT.email],
      reply_to: s.correo,
      subject: `${s.prueba ? "[PRUEBA] " : ""}Nueva solicitud: ${s.negocio} (${s.sucursales})`,
      html: `<div style="font-family:Arial,sans-serif;line-height:1.5">
        ${alerta}
        <h2 style="color:#2F7A5C">Nueva solicitud de diagnóstico${s.prueba ? " (registro de prueba)" : ""}</h2>
        <p><b>${esc(s.nombre)}</b> · ${esc(s.negocio)}<br>${esc(s.correo)}${s.whatsapp ? ` · WhatsApp ${esc(s.whatsapp)}` : ""}</p>
        <p>Giro: ${esc(s.giro)} · Sucursales: ${esc(s.sucursales)} · Registro: ${esc(s.registro_ventas)}<br>
        Le preocupa: ${esc(s.preocupaciones.join(", ") || "No indicó")}<br>
        Comentario: ${esc(s.detalle || "Sin comentario")}<br>Idioma: ${s.idioma}</p>
        <p style="color:#777">Contáctenlo dentro de 2 días hábiles.</p></div>`,
    });
    return "ok";
  } catch (e) {
    console.error("[notificaciones] correo a Grain falló:", e);
    return "falló";
  }
}

/**
 * Avisa a Grain de una solicitud nueva por todas las vías configuradas.
 * Nunca lanza excepción: devuelve qué funcionó para que quien llama sepa si el
 * lead quedó a salvo.
 */
export async function notificarSolicitud(s: Solicitud): Promise<ResultadoNotificacion> {
  const from = env("RESEND_FROM") || "Grain Consulting <onboarding@resend.dev>";
  const en = s.idioma === "en";

  // Prediagnóstico diferido al cliente. No cuenta como respaldo del lead y en
  // un registro de prueba no se manda.
  const tareaCliente =
    s.texto && !s.prueba && env("RESEND_API_KEY")
      ? resend({
          from,
          to: [s.correo],
          reply_to: CONTACT.email,
          bcc: [CONTACT.email],
          subject: en ? "Your Grain Consulting pre-diagnosis" : "Tu prediagnóstico de Grain Consulting",
          html: htmlPrediagnostico(s),
          scheduled_at: new Date(Date.now() + EMAIL_DELAY_HOURS * 3600 * 1000).toISOString(),
        }).catch((e) => {
          console.error("[notificaciones] prediagnóstico al cliente falló:", e);
        })
      : Promise.resolve();

  const [hoja, correoGrain] = await Promise.all([
    hojaDeCalculo(s),
    correoAGrain(s, from),
    tareaCliente,
  ]);

  return { algunoFuncionó: hoja === "ok" || correoGrain === "ok", hoja, correoGrain };
}
