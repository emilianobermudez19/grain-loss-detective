import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage } from "@/components/grain/LegalPage";
import { CONTACT, RESPONSABLE } from "@/lib/grain-data";

export const Route = createFileRoute("/aviso-de-privacidad")({
  head: () => ({
    meta: [
      { title: "Aviso de privacidad · Grain Consulting" },
      { name: "description", content: "Aviso de privacidad integral de Grain Consulting conforme a la LFPDPPP." },
      { property: "og:title", content: "Aviso de privacidad · Grain Consulting" },
      { property: "og:description", content: "Cómo tratamos y protegemos tus datos personales." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Aviso,
});

function Aviso() {
  return (
    <LegalPage title="Aviso de privacidad integral">
      <h2>1. Responsable</h2>
      <p>{RESPONSABLE.nombre}, quien opera bajo el nombre comercial Grain Consulting (en adelante, “Grain”), con operaciones en {RESPONSABLE.ubicacion}, es responsable del tratamiento de tus datos personales conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP), su Reglamento y demás normativa aplicable. El medio para atender cualquier asunto relacionado con tus datos, incluidos los derechos ARCO, es el correo {CONTACT.email}; también puedes escribirnos por WhatsApp al {CONTACT.whatsappLabel}.</p>

      <h2>2. Datos personales que recabamos</h2>
      <ul>
        <li><strong>Identificación y contacto:</strong> nombre, nombre del negocio, correo electrónico y, si lo das, número de WhatsApp.</li>
        <li><strong>Información del negocio:</strong> giro, número de sucursales, forma de registrar ventas, preocupaciones operativas y los comentarios que escribas en el formulario.</li>
        <li><strong>Datos de navegación:</strong> si aceptas las cookies de medición, datos técnicos como páginas visitadas, tipo de dispositivo, ubicación aproximada y acciones en el sitio. Consulta la <Link to="/politica-de-cookies" className="text-primary underline">política de cookies</Link>.</li>
        <li><strong>Información operativa de clientes:</strong> si contratas un servicio, los datos de ventas, compras, inventario, merma y reseñas que compartas. Esta información es del negocio y se trata bajo un acuerdo de confidencialidad.</li>
      </ul>
      <p>No solicitamos datos personales sensibles. Te pedimos no compartir en el formulario datos personales de tus clientes o empleados.</p>

      <h2>3. Finalidades</h2>
      <p><strong>Finalidades primarias</strong>, necesarias para atender tu solicitud:</p>
      <ul>
        <li>Elaborar y enviarte tu prediagnóstico y tu comanda de resultados.</li>
        <li>Contactarte por correo, teléfono o WhatsApp para dar seguimiento a tu solicitud y agendar llamadas.</li>
        <li>Prestarte los servicios que contrates, facturarlos y cumplir obligaciones legales.</li>
      </ul>
      <p><strong>Finalidades secundarias</strong>, que no son necesarias para el servicio:</p>
      <ul>
        <li>Enviarte información sobre nuevos servicios, contenidos o eventos de Grain.</li>
        <li>Medir el uso del sitio para mejorarlo.</li>
      </ul>
      <p>Si no quieres que usemos tus datos para las finalidades secundarias, escríbenos a {CONTACT.email}. Negarte no afecta la atención de tu solicitud.</p>

      <h2>4. Uso de inteligencia artificial</h2>
      <p>Para preparar tu prediagnóstico preliminar usamos herramientas de inteligencia artificial que procesan únicamente las respuestas que das en el formulario. El resultado es orientativo y lo revisa una persona de Grain antes de cualquier recomendación formal. No usamos tus datos para entrenar modelos propios.</p>

      <h2>5. Transferencias y encargados</h2>
      <p>No vendemos ni compartimos tus datos con terceros para fines propios de ellos. Para operar el sitio y el servicio nos apoyamos en proveedores que tratan datos por nuestra cuenta (encargados), obligados a mantener su confidencialidad, algunos con servidores fuera de México:</p>
      <ul>
        <li>Alojamiento del sitio y base de datos.</li>
        <li>Proveedores de inteligencia artificial para generar el prediagnóstico.</li>
        <li>Servicio de envío de correos electrónicos.</li>
        <li>Herramientas de hojas de cálculo y productividad para dar seguimiento a solicitudes.</li>
        <li>Herramientas de medición del sitio, solo si aceptas las cookies correspondientes.</li>
      </ul>
      <p>Podremos comunicar tus datos sin tu consentimiento en los casos que prevé el artículo 37 de la LFPDPPP, por ejemplo, cuando lo requiera una autoridad competente.</p>

      <h2>5.1 Confidencialidad y NDA</h2>
      <p>Firmamos un acuerdo de confidencialidad (NDA) contigo antes de revisar la información operativa de tu negocio, cuando tú lo pidas o al iniciar el diagnóstico. No vendemos tus datos, no los compartimos con terceros para fines propios de ellos, y no citamos tu caso ni usamos el nombre de tu negocio como referencia sin tu autorización por escrito.</p>

      <h2>6. Conservación</h2>
      <p>Conservamos los datos de solicitudes que no se convierten en servicio hasta por 24 meses y después los eliminamos. Los datos de clientes se conservan mientras dure la relación y el tiempo que exijan las leyes fiscales y mercantiles.</p>

      <h2>7. Derechos ARCO y revocación</h2>
      <p>Puedes acceder, rectificar, cancelar u oponerte al tratamiento de tus datos (derechos ARCO), así como revocar tu consentimiento o limitar su uso, enviando una solicitud a {CONTACT.email} con: tu nombre y un medio para responderte; una copia de tu identificación o la de tu representante; la descripción clara de los datos y del derecho que quieres ejercer; y cualquier documento que ayude a localizarlos. Te responderemos en un máximo de 20 días hábiles y, si procede, la haremos efectiva dentro de los 15 días hábiles siguientes.</p>

      <h2>8. Seguridad</h2>
      <p>Aplicamos medidas administrativas, técnicas y físicas razonables para proteger tus datos: acceso restringido, conexiones cifradas y proveedores con estándares de seguridad reconocidos.</p>

      <h2>9. Cookies</h2>
      <p>Usamos cookies y tecnologías similares. Las de medición solo se activan si las aceptas. Más detalle en la <Link to="/politica-de-cookies" className="text-primary underline">política de cookies</Link>.</p>

      <h2>10. Cambios a este aviso</h2>
      <p>Cualquier cambio a este aviso se publicará en esta página con su fecha de actualización.</p>
    </LegalPage>
  );
}
