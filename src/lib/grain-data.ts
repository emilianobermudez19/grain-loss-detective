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

/** Responsable del tratamiento de datos (aviso de privacidad y términos). */
export const RESPONSABLE = {
  nombre: "Emiliano Bermúdez Varela",
  domicilio: "[domicilio fiscal o de oficina]",
};

/** Dominio público del sitio, sin "/" al final (ej. "https://grainconsulting.mx"). Se usa para la imagen al compartir. */
export const SITE_URL = "";

/** Lugares de piloto que quedan este mes (se muestra en la franja del hero y en el cierre). */
export const PILOTOS = { quedan: 3, total: 3, mes: { es: "diciembre", en: "December" } as Bi };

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
export type DolorId = "merma" | "margen" | "faltantes" | "sucursal" | "clientes" | "datos";

export const DOLORES: { id: DolorId; titulo: Bi; fuga: Bi; solucion: Bi; recibes: Bi; tiempo: Bi }[] = [
  {
    id: "merma",
    titulo: { es: "Se tira mucha comida", en: "We throw away a lot of food" },
    fuga: { es: "Merma", en: "Food waste" },
    solucion: { es: "Medición de merma por insumo y sucursal + pronóstico de cuánto preparar.", en: "Waste measured by ingredient and location, plus a forecast of how much to prep." },
    recibes: { es: "Tu merma en pesos por insumo y sucursal, y cuánto preparar cada día.", en: "Your waste in money by ingredient and location, and how much to prep each day." },
    tiempo: { es: "30 días", en: "30 days" },
  },
  {
    id: "margen",
    titulo: { es: "Vendo mucho pero gano poco", en: "I sell a lot but earn little" },
    fuga: { es: "Margen", en: "Margin" },
    solucion: { es: "Costeo de recetas y margen por platillo.", en: "Recipe costing and margin per dish." },
    recibes: { es: "Cuánto te deja cada platillo y cuáles ajustar de precio o porción.", en: "What each dish really earns and which to reprice or re-portion." },
    tiempo: { es: "30 días", en: "30 days" },
  },
  {
    id: "faltantes",
    titulo: { es: "Me faltan dinero o producto", en: "Cash or stock goes missing" },
    fuga: { es: "Caja e inventario", en: "Cash and inventory" },
    solucion: { es: "Cruce de ventas, cobros e inventario.", en: "Cross-checking sales, payments and inventory." },
    recibes: { es: "Dónde no cuadran ventas, cobros e inventario, y cuánto suma.", en: "Where sales, payments and inventory don't match, and how much it adds up to." },
    tiempo: { es: "30 días", en: "30 days" },
  },
  {
    id: "sucursal",
    titulo: { es: "Una sucursal rinde menos", en: "One location underperforms" },
    fuga: { es: "Operación", en: "Operations" },
    solucion: { es: "Comparación de sucursales y turnos.", en: "Side-by-side comparison of locations and shifts." },
    recibes: { es: "Qué hace distinta a la sucursal que rinde menos, turno por turno.", en: "What makes the weaker location different, shift by shift." },
    tiempo: { es: "30 días", en: "30 days" },
  },
  {
    id: "clientes",
    titulo: { es: "No sé qué opinan mis clientes", en: "I don't know what my customers think" },
    fuga: { es: "Voz del cliente", en: "Customer voice" },
    solucion: { es: "Análisis de reseñas y quejas por sucursal.", en: "Reviews and complaints analyzed by location." },
    recibes: { es: "Las quejas que más se repiten por sucursal y qué te cuestan.", en: "The most repeated complaints by location and what they cost you." },
    tiempo: { es: "Mensual", en: "Monthly" },
  },
  {
    id: "datos",
    titulo: { es: "Mis datos están por todos lados", en: "My data is all over the place" },
    fuga: { es: "Información dispersa", en: "Scattered information" },
    solucion: { es: "Ordenar y conectar datos (PDFs, Excel, chats).", en: "Organizing and connecting data (PDFs, spreadsheets, chats)." },
    recibes: { es: "Tu información en un solo lugar, lista para tomar decisiones.", en: "Your information in one place, ready for decisions." },
    tiempo: { es: "30 días", en: "30 days" },
  },
];

/** Options keep a Spanish `value` (what we store) and a bilingual label. */
export type Opcion = { value: string; label: Bi };
const op = (es: string, en: string): Opcion => ({ value: es, label: { es, en } });

export const GIROS: Opcion[] = [
  op("Restaurante", "Restaurant"), op("Cafetería", "Coffee shop"), op("Franquicia de alimentos", "Food franchise"), op("Bar", "Bar"),
  op("Retail", "Retail"), op("Distribución", "Distribution"), op("Hotel", "Hotel"), op("Servicios", "Services"),
  op("E-commerce", "E-commerce"), op("Otro", "Other"),
];
export const SUCURSALES: Opcion[] = [op("1", "1"), op("2 a 5", "2 to 5"), op("6 a 15", "6 to 15"), op("Más de 15", "More than 15")];
export const REGISTROS: Opcion[] = [
  op("Libreta", "Notebook"), op("Excel", "Spreadsheets"), op("Caja registradora", "Cash register"),
  op("Punto de venta (POS)", "Point of sale (POS)"), op("ERP", "ERP"), op("No llevo registro", "I don't track it"),
];
export const USA_IA: Opcion[] = [
  op("Sí", "Yes"), op("No", "No"), op("No sé", "Not sure"),
];
export const PROCESOS_DOLOR: Opcion[] = [
  op("Servicio al cliente", "Customer service"), op("Ventas", "Sales"), op("RH", "HR"), op("Toda la empresa", "Whole company"),
];
export const labelOf = (list: Opcion[], value: string, lang: Lang) => list.find((o) => o.value === value)?.label[lang] ?? value;

export const esRestaurante = (giro: string) =>
  ["Restaurante", "Cafetería", "Franquicia de alimentos", "Bar"].includes(giro);

/** Rule-based instant recommendation for step (a) of the diagnostic. Returns the lines printed on the ticket. */
export function recomendacion(
  p: { giro?: string; sucursales: string; registro: string; dolores: DolorId[]; usa_ia?: string; proceso_dolor?: string },
  lang: Lang,
): string[] {
  const first = DOLORES.find((d) => d.id === p.dolores[0]);
  const multi = p.sucursales !== "1" && p.sucursales !== "";
  const L = (es: string, en: string) => (lang === "es" ? es : en);
  const out: string[] = [];
  const rest = !p.giro || esRestaurante(p.giro);

  if (rest) {
    out.push(
      first
        ? L(`Empezaríamos por tu fuga de ${first.fuga.es.toLowerCase()}: ${first.solucion.es.charAt(0).toLowerCase()}${first.solucion.es.slice(1)}`,
            `We'd start with your ${first.fuga.en.toLowerCase()} leak: ${first.solucion.en.charAt(0).toLowerCase()}${first.solucion.en.slice(1)}`)
        : L("Empezaríamos por ubicar dónde se va el dinero en pesos: merma, margen por platillo, faltantes y sucursales.",
            "We'd start by finding where money is lost in pesos: waste, margin per dish, shortfalls and locations."),
    );
    out.push(
      p.registro === "Libreta" || p.registro === "No llevo registro"
        ? L("Como llevas registro a mano, te daríamos un formato sencillo para fotografiar o capturar lo esencial durante 2 semanas.",
            "Since you track by hand, we'd give you a simple format to photograph or capture the essentials for 2 weeks.")
        : p.registro === "Excel"
          ? L("Con tus archivos de Excel de ventas y compras basta para arrancar.", "Your sales and purchase spreadsheets are enough to start.")
          : L("Con un reporte exportado de tu sistema basta para arrancar; no tienes que cambiar nada.", "An export from your system is enough to start; you don't have to change anything."),
    );
    if (multi && !p.dolores.includes("sucursal"))
      out.push(L("Como tienes varias sucursales, compararlas suele mostrar rápido dónde está la diferencia.",
                 "With several locations, comparing them usually shows quickly where the difference is."));
  } else if (p.usa_ia === "Sí") {
    out.push(
      L("Empezaríamos por una Auditoría de IA de 1 semana con tus conversaciones reales: dónde se equivoca, qué regla le falta y qué te cuesta.",
        "We'd start with a 1-week AI Audit on your real conversations: where it gets things wrong, what rule is missing and what it costs you."),
    );
    out.push(
      L("Mediríamos primero los casos que generan devoluciones, quejas o ventas perdidas, con cada número trazado a su conversación.",
        "We'd first measure the cases causing refunds, complaints or lost sales, with every number traced to its conversation."),
    );
  } else {
    const area = p.proceso_dolor && p.proceso_dolor !== "Toda la empresa" ? p.proceso_dolor.toLowerCase() : "servicio al cliente";
    out.push(
      L(`Antes de integrar IA, empezaríamos entendiendo cómo trabajan hoy en ${area} y con qué datos cuentan.`,
        `Before integrating AI, we'd start by understanding how your team actually works in ${p.proceso_dolor && p.proceso_dolor !== "Toda la empresa" ? labelOf(PROCESOS_DOLOR, p.proceso_dolor, "en").toLowerCase() : "customer service"} and what data you have.`),
    );
    out.push(
      L("Te diríamos qué integrar primero, con qué reglas claras y qué dejar en manos de tu equipo.",
        "We'd tell you what to integrate first, with clear rules and what should stay in your team's hands."),
    );
  }
  return out;
}
