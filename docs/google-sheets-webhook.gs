/**
 * Grain · Recibe cada solicitud de la página y la agrega a la hoja de prospectos.
 *
 * Cómo instalarlo (5 minutos):
 * 1. Abre la hoja "Grain · Prospectos y clientes" en Google Sheets.
 * 2. Extensiones → Apps Script. Borra lo que haya y pega este archivo completo. Guarda.
 * 3. Implementar → Nueva implementación → Tipo: Aplicación web.
 *    - Ejecutar como: Yo.
 *    - Quién tiene acceso: Cualquier persona.
 * 4. Autoriza los permisos y copia la URL que termina en /exec.
 * 5. En Vercel → Environment Variables, crea SHEETS_WEBHOOK_URL con esa URL.
 *
 * Las columnas siguen el orden de la hoja: Fecha de alta, Negocio, Giro, Sucursales, Contacto, Puesto,
 * Cómo lo conozco, WhatsApp, Correo, Origen, Estado, Próximo paso, Fecha próximo paso, Precio acordado, Notas.
 */
function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  var notas = [
    d.registro ? "Registro: " + d.registro : "",
    d.preocupaciones ? "Le preocupa: " + d.preocupaciones : "",
    d.detalle ? "Comentario: " + d.detalle : "",
    d.idioma === "en" ? "Idioma: inglés" : "",
    "ID: " + d.id,
  ].filter(String).join(" · ");
  sheet.appendRow([
    new Date(d.fecha || Date.now()),
    d.negocio || "",
    d.giro || "",
    d.sucursales || "",
    d.contacto || "",
    "",
    "",
    d.whatsapp || "",
    d.correo || "",
    "Página web",
    "Por contactar",
    "Llamar o escribir en 2 días hábiles",
    "",
    "",
    notas,
  ]);
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}
