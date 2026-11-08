import { CONTACT } from "./grain-data";
import { SEAL_DARK, SEAL_GREEN } from "@/components/grain/Logo";

export async function crearPdfPrediagnostico(p: { negocio: string; fecha: string; texto: string; idioma?: "es" | "en" }) {
  const en = p.idioma === "en";
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 56;

  // Horizontal logo
  const s = 4.2, ox = M, oy = 46;
  doc.setFillColor(207, 225, 214);
  for (let x = 0; x < 10; x++) for (let y = 0; y < 10; y++) doc.circle(ox + x * s, oy + y * s, 0.4, "F");
  doc.setFillColor(47, 122, 92);
  SEAL_GREEN.forEach(([x, y]) => doc.circle(ox + x * s, oy + y * s, 1.6, "F"));
  doc.setFillColor(46, 49, 54);
  SEAL_DARK.forEach(([x, y]) => doc.circle(ox + x * s, oy + y * s, 1.6, "F"));
  doc.setFont("helvetica", "bold"); doc.setFontSize(18); doc.setTextColor(47, 122, 92);
  doc.text("GRAIN", ox + 52, oy + 20);
  doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor(46, 49, 54);
  doc.text("C O N S U L T I N G", ox + 52, oy + 32);
  doc.setDrawColor(207, 225, 214); doc.line(M, 100, W - M, 100);

  doc.setFont("helvetica", "bold"); doc.setFontSize(17); doc.setTextColor(31, 79, 60);
  doc.text(en ? `Pre-diagnosis for ${p.negocio}` : `Prediagnóstico para ${p.negocio}`, M, 132, { maxWidth: W - 2 * M });
  doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(110, 110, 110);
  doc.text(new Date(p.fecha).toLocaleDateString(en ? "en-US" : "es-MX", { day: "numeric", month: "long", year: "numeric" }), M, 150);

  let y = 178;
  const pageBreak = (need: number) => { if (y + need > H - 110) { doc.addPage(); y = 60; } };
  for (const raw of p.texto.split("\n")) {
    const line = raw.trim();
    if (!line) { y += 6; continue; }
    const heading = /^\d\)/.test(line);
    doc.setFont("helvetica", heading ? "bold" : "normal");
    doc.setFontSize(heading ? 11.5 : 10.5);
    if (heading) { y += 6; doc.setTextColor(47, 122, 92); } else doc.setTextColor(46, 49, 54);
    const parts = doc.splitTextToSize(line, W - 2 * M);
    for (const part of parts) { pageBreak(16); doc.text(part, M, y); y += 15; }
  }

  pageBreak(70);
  y += 18;
  doc.setDrawColor(47, 122, 92); doc.line(M, y, M + 140, y); y += 16;
  doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(46, 49, 54);
  doc.text(`${CONTACT.founder} · ${en ? "Founder" : "Fundador"}, Grain Consulting`, M, y); y += 14;
  doc.setFont("helvetica", "normal"); doc.setFontSize(9.5);
  doc.text(`${CONTACT.email} · ${CONTACT.whatsappLabel}`, M, y);

  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i);
    doc.setFontSize(7.5); doc.setTextColor(130, 130, 130);
    doc.text(
      doc.splitTextToSize(en ? "Preliminary pre-diagnosis prepared with the help of AI tools from your answers. The full diagnosis is done with your real data." : "Prediagnóstico preliminar elaborado con apoyo de herramientas de IA a partir de tus respuestas. El diagnóstico completo se hace con tus datos reales.", W - 2 * M),
      M, H - 36,
    );
  }
  return doc;
}
