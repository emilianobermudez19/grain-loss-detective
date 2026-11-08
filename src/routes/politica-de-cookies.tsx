import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage } from "@/components/grain/LegalPage";
import { CONTACT } from "@/lib/grain-data";
import { resetCookieConsent } from "@/components/grain/Analytics";

export const Route = createFileRoute("/politica-de-cookies")({
  head: () => ({
    meta: [
      { title: "Política de cookies · Grain Consulting" },
      { name: "description", content: "Qué cookies usa el sitio de Grain Consulting y cómo controlarlas." },
      { property: "og:title", content: "Política de cookies · Grain Consulting" },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Cookies,
});

function Cookies() {
  return (
    <LegalPage title="Política de cookies">
      <p>Las cookies y tecnologías similares (como el almacenamiento local del navegador) son pequeños archivos que un sitio guarda en tu dispositivo para recordar preferencias o medir cómo se usa. Esta política explica cuáles usamos y cómo controlarlas.</p>

      <h2>1. Necesarias</h2>
      <p>Hacen funcionar el sitio y no requieren tu consentimiento. No sirven para identificarte con fines publicitarios.</p>
      <ul>
        <li><strong>Idioma:</strong> recuerda si elegiste español o inglés.</li>
        <li><strong>Consentimiento:</strong> recuerda si aceptaste o rechazaste las cookies de medición.</li>
        <li><strong>Seguridad y sesión:</strong> protegen formularios y, en el área de administración, mantienen la sesión iniciada.</li>
      </ul>

      <h2>2. De medición (solo si las aceptas)</h2>
      <p>Nos ayudan a saber cuántas personas visitan el sitio y qué partes usan, para mejorarlo. Según las herramientas que tengamos activas, pueden incluir:</p>
      <ul>
        <li><strong>Google Analytics y Google Tag Manager</strong> (Google): visitas, páginas y acciones en el sitio.</li>
        <li><strong>Microsoft Clarity</strong> (Microsoft): mapas de calor y grabaciones anónimas de navegación.</li>
        <li><strong>Meta Pixel</strong> (Meta): medición de campañas en Facebook e Instagram.</li>
      </ul>
      <p>Estas herramientas pueden tratar datos en servidores fuera de México conforme a sus propias políticas de privacidad.</p>

      <h2>3. Cómo controlarlas</h2>
      <p>La primera vez que entras te preguntamos si aceptas las cookies de medición. Puedes cambiar tu decisión cuando quieras con el botón de abajo, o borrar las cookies desde la configuración de tu navegador.</p>
      <button onClick={resetCookieConsent} className="mt-4 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
        Cambiar mis preferencias de cookies
      </button>

      <h2>4. Más información</h2>
      <p>Consulta nuestro <Link to="/aviso-de-privacidad" className="text-primary underline">aviso de privacidad</Link> o escríbenos a {CONTACT.email}.</p>
    </LegalPage>
  );
}
