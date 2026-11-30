import type { Bi, Lang } from "./i18n";

// ─────────────────────────────────────────────────────────────
// EDITABLE: datos del negocio. Cambia esto antes de publicar.
// ─────────────────────────────────────────────────────────────

/** Contact details (cambiar el correo cuando haya dominio propio). */
export const CONTACT = {
  email: "bermudez.v.emiliano@gmail.com",
  whatsapp: "525587930040",
  whatsappLabel: "+52 55 8793 0040",
  founder: "Emiliano Bermúdez",
};

/**
 * Responsable del tratamiento de datos (aviso de privacidad y términos).
 *
 * `ubicacion` es deliberadamente general: la ley exige un domicilio para
 * notificaciones, y ese papel lo cumple el correo de contacto, que sí es un
 * medio válido y verificable. NO publicar calle, número ni colonia: es el
 * domicilio particular del fundador y la página es pública.
 */
export const RESPONSABLE = {
  nombre: "Emiliano Bermúdez Varela",
  ubicacion: "Ciudad de México, México",
};

/** Dominio público del sitio, sin "/" al final (ej. "https://grainconsulting.mx"). Se usa para la imagen al compartir. */
export const SITE_URL = "";

/** Lugares de piloto por mes. */
export const PILOTOS_TOTAL = 3;

/**
 * Lugares ya tomados, por mes ("YYYY-MM"). Los meses que no aparecen aquí se
 * consideran con todos los lugares libres, así que el contador se repone solo
 * cada mes y nunca queda anunciando un mes que ya pasó.
 *
 * Para cerrar lugares del mes en curso, agrega su renglón:
 *   "2026-12": 2,   // quedan 1 de 3
 */
export const PILOTOS_TOMADOS: Record<string, number> = {};

const MESES_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MESES_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/**
 * Estado de los pilotos para una fecha dada (hoy por defecto).
 * El mes siempre es el mes real, de modo que en enero dice "enero" sin que
 * nadie tenga que acordarse de cambiarlo.
 */
export function pilotos(ahora: Date = new Date()): { quedan: number; total: number; mes: Bi; mesSiguiente: Bi } {
  const clave = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}`;
  const tomados = Math.min(PILOTOS_TOTAL, Math.max(0, PILOTOS_TOMADOS[clave] ?? 0));
  const sig = (ahora.getMonth() + 1) % 12;
  return {
    quedan: PILOTOS_TOTAL - tomados,
    total: PILOTOS_TOTAL,
    mes: { es: MESES_ES[ahora.getMonth()]!, en: MESES_EN[ahora.getMonth()]! },
    mesSiguiente: { es: MESES_ES[sig]!, en: MESES_EN[sig]! },
  };
}

/**
 * Precios "desde" de la carta, en MXN. Déjalo en null para mostrar "A cotizar".
 * En inglés se convierten a USD con USD_RATE.
 */
export const PRECIOS: Record<"diagnostico" | "seguimiento" | "voz", number | null> = {
  diagnostico: null,
  seguimiento: null,
  voz: null,
};

/** Tipo de cambio fijo para mostrar montos en USD en la versión en inglés. */
export const USD_RATE = 18;

/** Horas que esperamos antes de enviar el prediagnóstico por correo (Resend permite hasta 30 días). */
export const EMAIL_DELAY_HOURS = 24;

/** Link de Cal.com para agendar la llamada (ej. "https://cal.com/tu-usuario/20min"). Vacío = no se muestra. */
export const CAL_LINK = "";

export const waLink = (msg = "Hola, quiero mi diagnóstico de Grain") =>
  `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(msg)}`;

// ─────────────────────────────────────────────────────────────
// Restaurante de ejemplo: los mismos números en toda la página.
// ─────────────────────────────────────────────────────────────
export const EJEMPLO = {
  sucursales: [
    { nombre: "Centro", merma: 49000 },
    { nombre: "Norte", merma: 51000 },
    { nombre: "Sur", merma: 94000 },
  ],
  mermaDeMas: 44000, // Sur contra el promedio de las otras dos
  margenBajo: 83000, // utilidad extra si la arrachera dejara lo mismo que el resto del menú
  platillo: { nombre: "Arrachera", margen: 41, menu: 70 },
  recuperable: 127000,
};

// PYME de ejemplo (servicio al cliente): datos ficticios para la segunda demo.
export const EJEMPLO_PYME = {
  conversaciones: 1240,
  respuestasFallan: 148,
  costoMensual: 62000,
  fallas: [
    { motivo: { es: "Promete entregas o descuentos fuera de regla", en: "Promises deliveries or discounts outside policy" }, casos: 68 },
    { motivo: { es: "No escala quejas urgentes a una persona", en: "Fails to escalate urgent complaints to a person" }, casos: 47 },
    { motivo: { es: "Contesta con precios o inventario desactualizado", en: "Replies with outdated prices or stock" }, casos: 33 },
  ],
};

// ─────────────────────────────────────────────────────────────
// La barra: dolores, fugas y soluciones
// ─────────────────────────────────────────────────────────────
export type DolorId = "dinero" | "clientes" | "chatbot" | "datos" | "seguridad" | "margen";

export const DOLORES: { id: DolorId; titulo: Bi; fuga: Bi; solucion: Bi; recibes: Bi; tiempo: Bi }[] = [
  {
    id: "dinero",
    titulo: { es: "Se pierde dinero y no sé dónde", en: "Money is lost and I don't know where" },
    fuga: { es: "Fuga de dinero", en: "Money leak" },
    solucion: { es: "Auditoría de compras, inventario y ventas para ubicar la fuga en pesos.", en: "Audit of purchases, inventory and sales to locate the leak in pesos." },
    recibes: { es: "Dónde se va el dinero, con cada número trazado a su fuente y 3 acciones para frenarlo.", en: "Where money goes, with every number traced to its source and 3 actions to stop it." },
    tiempo: { es: "2 semanas", en: "2 weeks" },
  },
  {
    id: "clientes",
    titulo: { es: "Se pierden clientes", en: "Customers are leaving" },
    fuga: { es: "Retención y quejas", en: "Retention and churn" },
    solucion: { es: "Cruce de recurrencia, reseñas y motivos reales de abandono.", en: "Cross-analyzing repeat visits, reviews and true churn reasons." },
    recibes: { es: "Quién no regresa, por qué motivos y qué te cuesta no resolverlos.", en: "Who isn't returning, why, and what it costs not to fix it." },
    tiempo: { es: "2 semanas", en: "2 weeks" },
  },
  {
    id: "chatbot",
    titulo: { es: "Mi IA o chatbot contesta mal", en: "My AI or chatbot answers poorly" },
    fuga: { es: "Fallas de atención y ventas", en: "Service and sales failures" },
    solucion: { es: "Auditoría de conversaciones reales: dónde se equivoca, inventa o promete lo que no puede.", en: "Audit of real conversations: where it errs, invents or overpromises." },
    recibes: { es: "Fallas clasificadas, qué regla le falta y qué te cuesta cada error.", en: "Classified errors, missing rules and the exact cost of each failure." },
    tiempo: { es: "1 semana", en: "1 week" },
  },
  {
    id: "datos",
    titulo: { es: "Mis datos están por todos lados", en: "My data is all over the place" },
    fuga: { es: "Decisiones a ciegas", en: "Blind decisions" },
    solucion: { es: "Entendimiento y orden de lo que ya tienes: notas, Excel, chats, POS o ERP.", en: "Understanding and organizing what you have: notes, spreadsheets, chats, POS or ERP." },
    recibes: { es: "Mapa claro de tus datos, qué decisiones tomas a ciegas y qué medir primero.", en: "Clear map of your data, blind spots and what to measure first." },
    tiempo: { es: "1 semana", en: "1 week" },
  },
  {
    id: "seguridad",
    titulo: { es: "No sé si mi IA es segura", en: "I don't know if my AI is secure" },
    fuga: { es: "Exposición de datos y control", en: "Data exposure and control" },
    solucion: { es: "Gobernanza de IA: qué datos entran y salen, quién tiene acceso y qué pasa si falla.", en: "AI governance: what data enters and leaves, who has access and failure protocols." },
    recibes: { es: "Reglas claras de acceso, control de datos y qué dejar en manos de personas.", en: "Clear access rules, data control and what stays in human hands." },
    tiempo: { es: "Por proyecto", en: "Per project" },
  },
  {
    id: "margen",
    titulo: { es: "Vendo mucho pero gano poco", en: "I sell a lot but earn little" },
    fuga: { es: "Margen y costos ocultos", en: "Margin and hidden costs" },
    solucion: { es: "Costeo de recetas o servicios y rentabilidad real por línea.", en: "Recipe or service costing and actual profitability per line." },
    recibes: { es: "Cuánto te deja cada producto o servicio y cuáles ajustar de precio o costo.", en: "Real earnings per item/service and what to reprice or adjust." },
    tiempo: { es: "2 semanas", en: "2 weeks" },
  },
];

// ─────────────────────────────────────────────────────────────
// La carta: servicios de consultoría, auditoría y Growth Partner
// ─────────────────────────────────────────────────────────────
export type ServicioCarta = {
  id: string;
  nombre: Bi;
  tiempo: Bi;
  desc: Bi;
  notas: Bi;
  dolores: DolorId[];
  badge?: Bi;
};

export const SERVICIOS_CARTA: ServicioCarta[] = [
  {
    id: "entendimiento",
    nombre: { es: "Entendimiento de datos", en: "Data Understanding" },
    tiempo: { es: "1 semana", en: "1 week" },
    desc: {
      es: "Qué datos tienes, dónde están, qué decisiones tomas a ciegas y qué medir primero.",
      en: "What data you have, where it is, what decisions you make blindly and what to measure first.",
    },
    notas: {
      es: "El punto de partida para no dar palos de ciego.",
      en: "The starting point to stop guessing in the dark.",
    },
    dolores: ["datos"],
  },
  {
    id: "auditoria-datos",
    nombre: { es: "Auditoría de datos y procesos", en: "Data and Process Audit" },
    tiempo: { es: "2 semanas", en: "2 weeks" },
    desc: {
      es: "Dónde se pierde dinero, clientes y tiempo, con cada número trazado a su fuente.",
      en: "Where money, customers and time are lost, with every number traced to its source.",
    },
    notas: {
      es: "Cada número respaldado con evidencia, sin inventar nada.",
      en: "Every number backed by evidence, zero guessing.",
    },
    dolores: ["dinero", "margen", "clientes"],
    badge: { es: "Servicio central", en: "Core service" },
  },
  {
    id: "auditoria-ia",
    nombre: { es: "Auditoría de IA", en: "AI Audit" },
    tiempo: { es: "1 semana", en: "1 week" },
    desc: {
      es: "Revisamos lo que tu chatbot o IA ya contesta, con tus conversaciones reales: dónde se equivoca, inventa o promete lo que no puede, qué regla le falta y qué te cuesta.",
      en: "We review what your chatbot or AI is already answering, with your real chats: where it errs, invents or overpromises, what rule is missing and what it costs you.",
    },
    notas: {
      es: "Con tus conversaciones reales. Reglas claras donde la persona decide.",
      en: "With your real conversations. Clear rules where humans decide.",
    },
    dolores: ["chatbot"],
  },
  {
    id: "ciberseguridad-gobernanza",
    nombre: { es: "Ciberseguridad y gobernanza de IA", en: "AI Cybersecurity and Governance" },
    tiempo: { es: "Por proyecto", en: "Per project" },
    desc: {
      es: "Qué datos entran y salen de tu IA, quién tiene acceso, qué se guarda y qué pasa cuando falla. Gobernanza y manejo de IA dentro de los procesos, sin prometer pentest ni SOC 2.",
      en: "What data enters and leaves your AI, who has access, what is stored and what happens when it fails. Governance and control within processes, without pentest or SOC 2 claims.",
    },
    notas: {
      es: "Auditoría, reglas y control. No somos empresa de pentesting.",
      en: "Audit, rules and control. We are not a pentesting firm.",
    },
    dolores: ["seguridad"],
  },
  {
    id: "modelado-pronostico",
    nombre: { es: "Modelado y pronóstico", en: "Modeling and Forecasting" },
    tiempo: { es: "Por proyecto", en: "Per project" },
    desc: {
      es: "Modelos simples y explicables para prever demanda, merma y retorno, siempre con su margen de error y su fuente. Nunca prometemos una fecha exacta ni un número mágico.",
      en: "Simple, explainable models to forecast demand, waste and returns, always with error margins and sources. We never promise magic dates or numbers.",
    },
    notas: {
      es: "Modelos explicables con margen de error, sin números mágicos.",
      en: "Explainable models with error margins, no magic numbers.",
    },
    dolores: ["dinero", "margen"],
  },
  {
    id: "growth-partner",
    nombre: { es: "Growth Partner", en: "Growth Partner" },
    tiempo: { es: "Mensual", en: "Monthly" },
    desc: {
      es: "Seguimiento con una métrica base medida cada semana, capacitación al equipo y un porcentaje de la mejora medida.",
      en: "Ongoing partnership with one baseline metric tracked every week, team training, and a percentage of the measured improvement.",
    },
    notas: {
      es: "Acompañamiento cercano y capacitación. Solo si primero entendimos tus datos.",
      en: "Close partnership and training. Only after we understand your data first.",
    },
    dolores: ["dinero", "clientes", "margen"],
  },
];

/** Options keep a Spanish `value` (what we store) and a bilingual label. */
export type Opcion = { value: string; label: Bi };
const op = (es: string, en: string): Opcion => ({ value: es, label: { es, en } });

export const GIROS: Opcion[] = [
  op("Restaurante o alimentos", "Restaurant or food"),
  op("Retail o comercio", "Retail or commerce"),
  op("Distribución o mayoreo", "Distribution or wholesale"),
  op("Servicios profesionales", "Professional services"),
  op("Hoteles o turismo", "Hotels or hospitality"),
  op("E-commerce", "E-commerce"),
  op("Salud o bienestar", "Healthcare or wellness"),
  op("Otro", "Other"),
];

export const SUCURSALES: Opcion[] = [
  op("1 sucursal o 1 a 5 personas", "1 location or 1 to 5 people"),
  op("2 a 5 sucursales o 6 a 20 personas", "2 to 5 locations or 6 to 20 people"),
  op("6 a 15 sucursales o 21 a 50 personas", "6 to 15 locations or 21 to 50 people"),
  op("Más de 15 sucursales o más de 50 personas", "More than 15 locations or 50+ people"),
];

export const REGISTROS: Opcion[] = [
  op("Libreta / a mano", "Notebook / by hand"),
  op("Excel / hojas de cálculo", "Excel / spreadsheets"),
  op("Punto de venta (POS)", "Point of sale (POS)"),
  op("CRM", "CRM"),
  op("WhatsApp", "WhatsApp"),
  op("ERP / sistema integrado", "ERP / integrated system"),
  op("No llevamos registro", "We don't track it"),
];

export const USA_IA: Opcion[] = [
  op("Sí", "Yes"),
  op("No", "No"),
  op("No sé", "Not sure"),
];

export const PROCESOS_DOLOR: Opcion[] = [
  op("Servicio al cliente", "Customer service"),
  op("Ventas", "Sales"),
  op("RH", "HR"),
  op("Toda la empresa", "Whole company"),
];

export const labelOf = (list: Opcion[], value: string, lang: Lang) => list.find((o) => o.value === value)?.label[lang] ?? value;

export const esRestaurante = (giro: string) =>
  giro.toLowerCase().includes("restaurante") ||
  giro.toLowerCase().includes("alimento") ||
  giro.toLowerCase().includes("cafetería") ||
  giro.toLowerCase().includes("bar");

/** Rule-based instant recommendation for the diagnostic ticket. */
export function recomendacion(
  p: { giro?: string; sucursales: string; registro: string; dolores: DolorId[]; usa_ia?: string; proceso_dolor?: string },
  lang: Lang,
): string[] {
  const first = DOLORES.find((d) => d.id === p.dolores[0]);
  const L = (es: string, en: string) => (lang === "es" ? es : en);
  const out: string[] = [];
  const rest = !p.giro || esRestaurante(p.giro);

  if (p.dolores.includes("seguridad")) {
    out.push(
      L(
        "Empezaríamos por mapear qué datos entran y salen de tu IA, qué personas tienen acceso y qué protocolos existen cuando la herramienta falla.",
        "We'd start by mapping what data enters and leaves your AI, who has access, and what protocols exist when the tool fails.",
      ),
    );
    out.push(
      L(
        "Regla clara: gobernanza y control operativo dentro de los procesos, sin prometer pentest ni SOC 2.",
        "Clear rule: operational governance and control within processes, without pentest or SOC 2 claims.",
      ),
    );
  } else if (p.usa_ia === "Sí" || p.dolores.includes("chatbot")) {
    out.push(
      L(
        "Empezaríamos por una Auditoría de IA de 1 semana con tus conversaciones reales: dónde se equivoca, qué inventa y qué regla clara le falta.",
        "We'd start with a 1-week AI Audit on real chats: where it errs, what it invents, and which clear rule is missing.",
      ),
    );
    out.push(
      L(
        "Mediríamos las fallas que generan quejas, devoluciones o ventas perdidas, con cada caso trazado a su conversación original.",
        "We'd measure failures that cause complaints, refunds, or lost sales, with each case traced to its original chat.",
      ),
    );
  } else if (rest) {
    out.push(
      first
        ? L(
            `Empezaríamos por tu dolor de ${first.fuga.es.toLowerCase()}: ${first.solucion.es.charAt(0).toLowerCase()}${first.solucion.es.slice(1)}`,
            `We'd start with your ${first.fuga.en.toLowerCase()}: ${first.solucion.en.charAt(0).toLowerCase()}${first.solucion.en.slice(1)}`,
          )
        : L(
            "Empezaríamos por ubicar dónde se va el dinero en pesos: merma, margen por platillo, faltantes y sucursales.",
            "We'd start by finding where money is lost in pesos: waste, dish margins, shortages, and branches.",
          ),
    );
    out.push(
      p.registro.includes("Libreta") || p.registro.includes("No llevamos")
        ? L(
            "Como llevas registro manual, te daríamos un formato ágil para fotografiar o capturar lo esencial durante 2 semanas.",
            "Since you track manually, we'd provide a simple format to photo or log essentials for 2 weeks.",
          )
        : p.registro.includes("Excel")
          ? L("Con tus archivos de Excel de ventas y compras basta para arrancar; no tienes que cambiar nada.", "Your existing sales and purchase spreadsheets are enough to start; no system changes needed.")
          : L("Con un reporte exportado de tu sistema (POS/ERP) basta para arrancar sin alterar tu operación.", "An export from your existing system (POS/ERP) is enough to start without disrupting operations."),
    );
  } else {
    const area = p.proceso_dolor && p.proceso_dolor !== "Toda la empresa" ? p.proceso_dolor.toLowerCase() : "servicio al cliente";
    out.push(
      L(
        `Antes de pensar en software o IA, entenderíamos cómo trabaja tu equipo hoy en ${area} y con qué datos cuentan.`,
        `Before thinking about software or AI, we'd understand how your team actually works in ${p.proceso_dolor && p.proceso_dolor !== "Toda la empresa" ? labelOf(PROCESOS_DOLOR, p.proceso_dolor, "en").toLowerCase() : "customer service"} and what data exists.`,
      ),
    );
    out.push(
      L(
        "Te diríamos qué ordenar primero, con reglas claras y qué decisiones deben quedarse en manos de tu equipo.",
        "We'd outline what to organize first, with clear rules, and which decisions must stay in human hands.",
      ),
    );
  }

  out.push(
    L(
      "Promesa Grain: no servimos lo que no está en la comanda. Si no está en tus datos, no lo inventamos; te lo preguntamos.",
      "Grain promise: we don't serve what's not on the ticket. If it's not in your data, we don't invent it; we ask you.",
    ),
  );

  return out;
}
