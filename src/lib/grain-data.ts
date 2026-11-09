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
  recuperable: 128000,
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

// ─────────────────────────────────────────────────────────────
// Otros sectores: una página por giro en /sectores/<slug>
// ─────────────────────────────────────────────────────────────
export type Sector = {
  slug: string;
  nombre: Bi;
  titulo: Bi;
  intro: Bi;
  dolores: { fuga: Bi; problema: Bi; recibes: Bi }[];
  datos: Bi[];
  ticket: { label: Bi; monto?: number; texto?: Bi }[];
  total: { label: Bi; monto: number };
};

export const SECTORES: Sector[] = [
  {
    slug: "retail",
    nombre: { es: "Retail", en: "Retail" },
    titulo: { es: "Cuánto dinero pierde tu tienda y dónde.", en: "How much money your store loses, and where." },
    intro: {
      es: "En una cadena de tiendas el dinero se va en inventario que no cuadra, producto que no se mueve y sucursales que venden distinto con el mismo surtido. Lo medimos con lo que ya registra tu punto de venta.",
      en: "In a store chain, money leaks through inventory that doesn't match, stock that doesn't move and locations that sell differently with the same assortment. We measure it with what your POS already records.",
    },
    dolores: [
      { fuga: { es: "Inventario que no cuadra", en: "Inventory that doesn't match" }, problema: { es: "Lo que dice el sistema no es lo que hay en el anaquel.", en: "What the system says isn't what's on the shelf." }, recibes: { es: "Diferencias en pesos por tienda y categoría, y dónde se concentran.", en: "Gaps in money by store and category, and where they concentrate." } },
      { fuga: { es: "Producto sin rotar", en: "Slow-moving stock" }, problema: { es: "Capital detenido en mercancía que lleva meses sin venderse.", en: "Cash tied up in goods that haven't sold in months." }, recibes: { es: "Lista de productos a liquidar o dejar de comprar, con el dinero que liberas.", en: "Products to clear or stop buying, with the cash you free up." } },
      { fuga: { es: "Margen por producto", en: "Margin per product" }, problema: { es: "Se vende mucho de lo que menos deja.", en: "You sell a lot of what earns least." }, recibes: { es: "Margen real por producto y categoría, y qué ajustar de precio o surtido.", en: "Real margin by product and category, and what to reprice or drop." } },
      { fuga: { es: "Tiendas que rinden distinto", en: "Stores that perform differently" }, problema: { es: "Mismo surtido, resultados muy diferentes.", en: "Same assortment, very different results." }, recibes: { es: "Qué hace distinta a la tienda que rinde menos.", en: "What sets the weaker store apart." } },
    ],
    datos: [
      { es: "Ventas por producto y tienda (punto de venta o Excel)", en: "Sales by product and store (POS or spreadsheets)" },
      { es: "Compras o facturas XML del SAT", en: "Purchases or supplier invoices" },
      { es: "Conteos de inventario o ajustes", en: "Stock counts or adjustments" },
    ],
    ticket: [
      { label: { es: "Inventario que no cuadra, Tienda 3", en: "Inventory gap, Store 3" }, monto: 38000 },
      { label: { es: "Margen bajo, categoría bebidas", en: "Low margin, beverages" }, monto: 26000 },
      { label: { es: "Capital en producto sin rotar", en: "Cash in slow stock" }, monto: 120000 },
    ],
    total: { label: { es: "Recuperable al mes", en: "Recoverable per month" }, monto: 64000 },
  },
  {
    slug: "distribucion",
    nombre: { es: "Distribución", en: "Distribution" },
    titulo: { es: "Cuánto dinero pierde tu distribuidora y dónde.", en: "How much money your distribution business loses, and where." },
    intro: {
      es: "En distribución el dinero se va entre caducidades, devoluciones, rutas caras y clientes que compran mucho pero dejan poco. Cruzamos ventas, inventario y entregas para ponerle número.",
      en: "In distribution, money slips away through expiries, returns, costly routes and customers who buy a lot but leave little. We cross sales, inventory and deliveries to put a number on it.",
    },
    dolores: [
      { fuga: { es: "Caducidad y merma en almacén", en: "Expiry and warehouse loss" }, problema: { es: "Producto que vence antes de salir.", en: "Product that expires before it ships." }, recibes: { es: "Merma en pesos por producto y almacén, y cuánto comprar.", en: "Loss in money by product and warehouse, and how much to buy." } },
      { fuga: { es: "Clientes poco rentables", en: "Unprofitable customers" }, problema: { es: "Descuentos, devoluciones y entregas que se comen el margen.", en: "Discounts, returns and deliveries eat the margin." }, recibes: { es: "Margen real por cliente y qué condiciones renegociar.", en: "Real margin per customer and which terms to renegotiate." } },
      { fuga: { es: "Devoluciones", en: "Returns" }, problema: { es: "Se regresan productos sin que nadie sepa por qué.", en: "Products come back and nobody knows why." }, recibes: { es: "Devoluciones por causa, cliente y ruta, en pesos.", en: "Returns by cause, customer and route, in money." } },
      { fuga: { es: "Costo por entrega", en: "Cost per delivery" }, problema: { es: "Rutas que cuestan más de lo que venden.", en: "Routes that cost more than they sell." }, recibes: { es: "Costo y venta por ruta, y cuáles ajustar.", en: "Cost and sales per route, and which to adjust." } },
    ],
    datos: [
      { es: "Ventas por cliente y producto", en: "Sales by customer and product" },
      { es: "Inventario, entradas y salidas de almacén", en: "Inventory and warehouse movements" },
      { es: "Devoluciones y notas de crédito", en: "Returns and credit notes" },
      { es: "Rutas o entregas (aunque sea en Excel)", en: "Routes or deliveries (even in a spreadsheet)" },
    ],
    ticket: [
      { label: { es: "Caducidad en almacén", en: "Warehouse expiry" }, monto: 52000 },
      { label: { es: "Devoluciones sin causa registrada", en: "Returns with no recorded cause" }, monto: 31000 },
      { label: { es: "Clientes con margen negativo", en: "Customers with negative margin" }, texto: { es: "7", en: "7" } },
    ],
    total: { label: { es: "Recuperable al mes", en: "Recoverable per month" }, monto: 83000 },
  },
  {
    slug: "hoteles",
    nombre: { es: "Hoteles", en: "Hotels" },
    titulo: { es: "Cuánto dinero pierde tu hotel y dónde.", en: "How much money your hotel loses, and where." },
    intro: {
      es: "En un hotel las fugas están en alimentos y bebidas, en insumos por habitación y en lo que los huéspedes se quejan en sus reseñas. Las medimos por área y te decimos qué ajustar.",
      en: "In a hotel, the leaks are in food and beverage, in supplies per room and in what guests complain about in reviews. We measure them by area and tell you what to adjust.",
    },
    dolores: [
      { fuga: { es: "Merma en alimentos y bebidas", en: "Food and beverage waste" }, problema: { es: "Buffets y room service que preparan de más.", en: "Buffets and room service that over-prepare." }, recibes: { es: "Merma en pesos por servicio y cuánto preparar según ocupación.", en: "Waste in money by service and how much to prep by occupancy." } },
      { fuga: { es: "Insumos por habitación", en: "Supplies per room" }, problema: { es: "Amenidades y blancos que se consumen de más.", en: "Amenities and linens consumed beyond need." }, recibes: { es: "Consumo por habitación ocupada y dónde se dispara.", en: "Use per occupied room and where it spikes." } },
      { fuga: { es: "Voz del huésped", en: "Guest voice" }, problema: { es: "Las mismas quejas se repiten y bajan la calificación.", en: "The same complaints repeat and pull the rating down." }, recibes: { es: "Quejas más repetidas por tema y qué te cuestan.", en: "Most repeated complaints by topic and what they cost you." } },
    ],
    datos: [
      { es: "Ventas de alimentos y bebidas", en: "Food and beverage sales" },
      { es: "Compras de insumos y amenidades", en: "Supply and amenity purchases" },
      { es: "Ocupación diaria", en: "Daily occupancy" },
      { es: "Reseñas públicas (las juntamos nosotros)", en: "Public reviews (we collect them)" },
    ],
    ticket: [
      { label: { es: "Merma de buffet", en: "Buffet waste" }, monto: 46000 },
      { label: { es: "Amenidades de más", en: "Excess amenities" }, monto: 12000 },
      { label: { es: "Quejas de limpieza", en: "Cleaning complaints" }, texto: { es: "23% de reseñas", en: "23% of reviews" } },
    ],
    total: { label: { es: "Recuperable al mes", en: "Recoverable per month" }, monto: 58000 },
  },
  {
    slug: "ecommerce",
    nombre: { es: "E-commerce", en: "E-commerce" },
    titulo: { es: "Cuánto dinero pierde tu tienda en línea y dónde.", en: "How much money your online store loses, and where." },
    intro: {
      es: "En e-commerce un producto que se vende bien puede dejar pérdida después de envíos, comisiones y devoluciones. Calculamos el margen real por producto y canal.",
      en: "In e-commerce, a best-seller can lose money after shipping, fees and returns. We calculate real margin by product and channel.",
    },
    dolores: [
      { fuga: { es: "Margen real por producto", en: "Real margin per product" }, problema: { es: "Envío, comisión del marketplace y publicidad se comen la ganancia.", en: "Shipping, marketplace fees and ads eat the profit." }, recibes: { es: "Margen después de todo, por producto y canal.", en: "Margin after everything, by product and channel." } },
      { fuga: { es: "Devoluciones", en: "Returns" }, problema: { es: "Productos que regresan una y otra vez.", en: "Products that keep coming back." }, recibes: { es: "Devoluciones por producto y causa, en pesos.", en: "Returns by product and cause, in money." } },
      { fuga: { es: "Inventario sin rotar", en: "Slow-moving stock" }, problema: { es: "Capital detenido en almacén o en fulfillment.", en: "Cash stuck in a warehouse or fulfillment center." }, recibes: { es: "Qué liquidar y qué dejar de reabastecer.", en: "What to clear and what to stop restocking." } },
    ],
    datos: [
      { es: "Pedidos de tu tienda o marketplace", en: "Orders from your store or marketplace" },
      { es: "Costos de producto y envío", en: "Product and shipping costs" },
      { es: "Comisiones y gasto en publicidad", en: "Fees and ad spend" },
      { es: "Devoluciones", en: "Returns" },
    ],
    ticket: [
      { label: { es: "Productos con margen negativo", en: "Products with negative margin" }, texto: { es: "14", en: "14" } },
      { label: { es: "Devoluciones evitables", en: "Avoidable returns" }, monto: 27000 },
      { label: { es: "Publicidad en productos sin margen", en: "Ads on no-margin products" }, monto: 18000 },
    ],
    total: { label: { es: "Recuperable al mes", en: "Recoverable per month" }, monto: 45000 },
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
export const labelOf = (list: Opcion[], value: string, lang: Lang) => list.find((o) => o.value === value)?.label[lang] ?? value;

/** Rule-based instant recommendation for step (a) of the diagnostic. Returns the lines printed on the ticket. */
export function recomendacion(p: { sucursales: string; registro: string; dolores: DolorId[] }, lang: Lang): string[] {
  const first = DOLORES.find((d) => d.id === p.dolores[0]);
  const multi = p.sucursales !== "1" && p.sucursales !== "";
  const L = (es: string, en: string) => (lang === "es" ? es : en);
  const out: string[] = [];
  out.push(
    first
      ? L(`Empezaríamos por tu fuga de ${first.fuga.es.toLowerCase()}: ${first.solucion.es.charAt(0).toLowerCase()}${first.solucion.es.slice(1)}`,
          `We'd start with your ${first.fuga.en.toLowerCase()} leak: ${first.solucion.en.charAt(0).toLowerCase()}${first.solucion.en.slice(1)}`)
      : L("Empezaríamos por ubicar dónde se va el dinero: merma, margen por platillo y faltantes.",
          "We'd start by finding where the money goes: waste, margin per dish and shortfalls."),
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
  return out;
}
