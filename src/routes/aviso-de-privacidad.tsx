import { createFileRoute } from "@tanstack/react-router";
import { Nav, Footer } from "@/components/grain/SiteChrome";
import { CONTACT } from "@/lib/grain-data";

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
    <div>
      <Nav />
      <main className="mx-auto max-w-3xl px-4 pt-28 pb-20 leading-relaxed [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_p]:mt-3 [&_li]:mt-1">
        <h1 className="text-3xl font-bold">Aviso de privacidad</h1>
        <p className="text-sm text-muted-foreground">Texto base para revisión. Última actualización: {new Date().toLocaleDateString("es-MX")}.</p>
        <h2>1. Responsable</h2>
        <p>Emiliano Bermúdez Varela, quien opera bajo el nombre comercial Grain Consulting, con domicilio en [domicilio], es responsable del tratamiento de tus datos personales conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP) y su Reglamento.</p>
        <h2>2. Datos que recabamos</h2>
        <ul className="list-disc pl-6"><li>Identificación y contacto: nombre, nombre del negocio, correo electrónico y WhatsApp.</li><li>Datos del negocio: giro, número de sucursales, forma de registrar ventas y preocupaciones operativas.</li></ul>
        <p>No recabamos datos personales sensibles.</p>
        <h2>3. Finalidades</h2>
        <p>Primarias: elaborar tu prediagnóstico, contactarte para darle seguimiento y, en su caso, prestarte nuestros servicios. Secundarias: enviarte información sobre nuestros servicios. Puedes negarte a las secundarias escribiendo a {CONTACT.email}.</p>
        <h2>4. Uso de herramientas tecnológicas</h2>
        <p>Para preparar tu prediagnóstico preliminar usamos herramientas de inteligencia artificial que procesan únicamente las respuestas que nos das en el formulario.</p>
        <h2>5. Transferencias</h2>
        <p>No transferimos tus datos a terceros salvo a proveedores que nos dan servicios de alojamiento y procesamiento, obligados a mantener su confidencialidad, o cuando lo exija la ley.</p>
        <h2>6. Derechos ARCO</h2>
        <p>Puedes acceder, rectificar, cancelar u oponerte al tratamiento de tus datos, así como revocar tu consentimiento, enviando una solicitud a {CONTACT.email} con tu nombre, el derecho que deseas ejercer y una copia de tu identificación. Responderemos en un plazo máximo de 20 días hábiles.</p>
        <h2>7. Cambios</h2>
        <p>Cualquier cambio a este aviso se publicará en esta página.</p>
      </main>
      <Footer />
    </div>
  );
}
