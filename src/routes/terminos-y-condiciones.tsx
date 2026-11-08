import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage } from "@/components/grain/LegalPage";
import { CONTACT, RESPONSABLE } from "@/lib/grain-data";

export const Route = createFileRoute("/terminos-y-condiciones")({
  head: () => ({
    meta: [
      { title: "Términos y condiciones · Grain Consulting" },
      { name: "description", content: "Términos y condiciones de uso del sitio y de los servicios de Grain Consulting." },
      { property: "og:title", content: "Términos y condiciones · Grain Consulting" },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Terminos,
});

function Terminos() {
  return (
    <LegalPage title="Términos y condiciones">
      <p>Estos términos regulan el uso de este sitio y la contratación de los servicios de {RESPONSABLE.nombre}, quien opera bajo el nombre comercial Grain Consulting (“Grain”). Al usar el sitio o enviar una solicitud aceptas estos términos. Si no estás de acuerdo, te pedimos no usar el sitio.</p>

      <h2>1. Qué ofrecemos</h2>
      <p>Grain presta servicios de consultoría de datos y estrategia de negocio: diagnóstico de fugas de dinero (merma, margen, faltantes, operación de sucursales), seguimiento periódico, análisis de la voz del cliente y proyectos a la medida. El alcance, la duración y el precio de cada servicio se fijan por escrito en una propuesta o contrato antes de empezar.</p>

      <h2>2. Herramientas del sitio</h2>
      <ul>
        <li><strong>La barra, la calculadora y la comanda</strong> son herramientas informativas. Sus cifras son estimaciones basadas en lo que escribes y en referencias públicas; no son un diagnóstico de tu negocio.</li>
        <li><strong>El prediagnóstico</strong> se prepara con apoyo de inteligencia artificial a partir de tus respuestas. Es orientativo y no sustituye el diagnóstico con tus datos reales.</li>
        <li>Nada en el sitio constituye asesoría legal, fiscal, contable o de inversión.</li>
      </ul>

      <h2>3. Piloto</h2>
      <p>Cuando se ofrece un mes piloto sin costo, los lugares son limitados y se asignan a criterio de Grain. Antes de iniciar se acuerdan por escrito el alcance del piloto, los datos que compartirás y el precio de los meses siguientes. Al terminar el piloto puedes decidir no continuar, sin costo.</p>

      <h2>4. Precios y pagos</h2>
      <p>Los precios publicados en el sitio son de referencia (“desde”) y pueden cambiar. El precio aplicable es el de la propuesta aceptada. Salvo que se indique otra cosa, los precios están en pesos mexicanos y no incluyen IVA. Las condiciones de pago y facturación se establecen en cada propuesta.</p>

      <h2>5. Tus obligaciones</h2>
      <ul>
        <li>Dar información verdadera y tener derecho a compartir los datos que nos entregas.</li>
        <li>No usar el sitio para fines ilícitos, para enviar solicitudes falsas o automatizadas, ni intentar afectar su funcionamiento.</li>
        <li>Revisar y decidir por ti mismo la aplicación de nuestras recomendaciones en tu negocio.</li>
      </ul>

      <h2>6. Confidencialidad</h2>
      <p>La información operativa que compartas para un servicio es confidencial. Grain la usará solo para prestarte el servicio y firmará contigo un acuerdo de confidencialidad cuando lo solicites o al iniciar un piloto. Podremos usar resultados de forma agregada y anónima, sin identificar a tu negocio, y solo citaremos tu caso con tu autorización por escrito.</p>

      <h2>7. Propiedad intelectual</h2>
      <p>La marca Grain Consulting, el logotipo, los textos, diseños, metodologías y el software del sitio, incluida la plataforma BIOS, son propiedad de Grain o se usan con autorización. Tus datos siguen siendo tuyos; los reportes que te entreguemos los puedes usar libremente dentro de tu negocio.</p>

      <h2>8. Responsabilidad</h2>
      <p>Grain prestará sus servicios con diligencia profesional, pero no garantiza un resultado económico específico, porque depende de decisiones y factores fuera de su control. En la medida que lo permita la ley, la responsabilidad de Grain por cualquier servicio se limita al monto efectivamente pagado por ese servicio en los últimos tres meses. Grain no responde por interrupciones del sitio ajenas a su control ni por el contenido de sitios de terceros enlazados.</p>

      <h2>9. Datos personales</h2>
      <p>El tratamiento de tus datos se rige por nuestro <Link to="/aviso-de-privacidad" className="text-primary underline">aviso de privacidad</Link> y nuestra <Link to="/politica-de-cookies" className="text-primary underline">política de cookies</Link>.</p>

      <h2>10. Cambios</h2>
      <p>Podemos actualizar estos términos. La versión vigente es la publicada en esta página; los cambios no afectan servicios ya contratados salvo que ambas partes lo acuerden.</p>

      <h2>11. Ley aplicable y jurisdicción</h2>
      <p>Estos términos se rigen por las leyes de los Estados Unidos Mexicanos. Para cualquier controversia, las partes se someten a los tribunales competentes de la Ciudad de México, sin perjuicio de los derechos que te otorga la Ley Federal de Protección al Consumidor cuando aplique.</p>

      <h2>12. Contacto</h2>
      <p>Para dudas sobre estos términos escríbenos a {CONTACT.email} o por WhatsApp al {CONTACT.whatsappLabel}.</p>
    </LegalPage>
  );
}
