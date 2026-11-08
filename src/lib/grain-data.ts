// Contact details: [PONER LOS REALES]
export const CONTACT = {
  email: "hola@grainconsulting.mx",
  whatsapp: "5215500000000",
  whatsappLabel: "+52 55 0000 0000",
  founder: "[Tu nombre]",
};
export const waLink = (msg = "Hola, quiero mi diagnóstico de Grain") =>
  `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(msg)}`;

export type DolorId = "merma" | "margen" | "faltantes" | "sucursal" | "clientes" | "datos";

export const DOLORES: {
  id: DolorId; titulo: string; fuga: string; solucion: string; recibes: string; tiempo: string;
}[] = [
  { id: "merma", titulo: "Se tira mucha comida", fuga: "Merma", solucion: "Medición de merma por insumo y sucursal + pronóstico de cuánto preparar.", recibes: "Tu merma en pesos por insumo y sucursal, y cuánto preparar cada día.", tiempo: "30 días" },
  { id: "margen", titulo: "Vendo mucho pero gano poco", fuga: "Margen", solucion: "Costeo de recetas y margen por platillo.", recibes: "Cuánto te deja cada platillo y cuáles ajustar de precio o porción.", tiempo: "30 días" },
  { id: "faltantes", titulo: "Me faltan dinero o producto", fuga: "Caja e inventario", solucion: "Cruce de ventas, cobros e inventario.", recibes: "Dónde no cuadran ventas, cobros e inventario, y cuánto suma.", tiempo: "30 días" },
  { id: "sucursal", titulo: "Una sucursal rinde menos", fuga: "Operación", solucion: "Comparación de sucursales y turnos.", recibes: "Qué hace distinta a la sucursal que rinde menos, turno por turno.", tiempo: "30 días" },
  { id: "clientes", titulo: "No sé qué opinan mis clientes", fuga: "Voz del cliente", solucion: "Análisis de reseñas y quejas por sucursal.", recibes: "Las quejas que más se repiten por sucursal y qué te cuestan.", tiempo: "Mensual" },
  { id: "datos", titulo: "Mis datos están por todos lados", fuga: "Información dispersa", solucion: "Ordenar y conectar datos (PDFs, Excel, chats).", recibes: "Tu información en un solo lugar, lista para tomar decisiones.", tiempo: "30 días" },
];

export const GIROS = ["Restaurante", "Cafetería", "Franquicia de alimentos", "Bar", "Retail", "Distribución", "Hotel", "Servicios", "E-commerce", "Otro"];
export const SUCURSALES = ["1", "2 a 5", "6 a 15", "Más de 15"];
export const REGISTROS = ["Libreta", "Excel", "Caja registradora", "Punto de venta (POS)", "ERP", "No llevo registro"];

/** Rule-based instant recommendation for step (a) of the diagnostic. */
export function recomendacion(p: { giro: string; sucursales: string; registro: string; dolores: DolorId[] }): string {
  const first = DOLORES.find((d) => d.id === p.dolores[0]);
  const multi = p.sucursales !== "1" && p.sucursales !== "";
  const base = first
    ? `Empezaríamos por tu fuga de ${first.fuga.toLowerCase()}: ${first.solucion.charAt(0).toLowerCase()}${first.solucion.slice(1)}`
    : "Empezaríamos por ubicar dónde se va el dinero: merma, margen por platillo y faltantes.";
  const reg =
    p.registro === "Libreta" || p.registro === "No llevo registro"
      ? " Como llevas registro a mano, te daríamos un formato sencillo para fotografiar o capturar lo esencial durante 2 semanas."
      : p.registro === "Excel"
        ? " Con tus archivos de Excel de ventas y compras basta para arrancar."
        : " Con un reporte exportado de tu sistema basta para arrancar; no tienes que cambiar nada.";
  const suc = multi && !p.dolores.includes("sucursal") ? " Como tienes varias sucursales, compararlas suele mostrar rápido dónde está la diferencia." : "";
  return base + reg + suc;
}
