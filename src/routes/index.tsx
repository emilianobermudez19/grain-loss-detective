import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { NodeMesh } from "@/components/grain/NodeMesh";
import { Nav, Footer, WhatsAppFab } from "@/components/grain/SiteChrome";
import { Diagnostico } from "@/components/grain/Diagnostico";
import { Ticket } from "@/components/grain/Ticket";
import { CountUp, Reveal, useInView } from "@/components/grain/Motion";
import { DOLORES, EJEMPLO, EJEMPLO_PYME, pilotos, SERVICIOS_CARTA, SITE_URL, type DolorId } from "@/lib/grain-data";
import { useMoney, useT, type Bi } from "@/lib/i18n";
import { track } from "@/lib/analytics";
import { ArrowRight, Check, Compass, Eye, Handshake, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Grain Consulting · Cuánto dinero pierde tu negocio y dónde" },
      {
        name: "description",
        content:
          "Entendemos tus datos y tus procesos antes de venderte IA. Auditamos dónde pierdes dinero y clientes, y te ayudamos a recuperarlo, con cada número trazado a su fuente.",
      },
      { property: "og:title", content: "Grain Consulting · Directo al grano" },
      { property: "og:description", content: "Entendemos tus datos y tus procesos antes de venderte IA." },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "es_MX" },
      { property: "og:locale:alternate", content: "en_US" },
      { property: "og:image", content: `${SITE_URL}/og-image.png` },
      { name: "twitter:image", content: `${SITE_URL}/og-image.png` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const Eyebrow = ({ children, light = false }: { children: React.ReactNode; light?: boolean }) => (
  <p className={`text-xs font-semibold uppercase tracking-[0.25em] ${light ? "text-secondary" : "text-primary"}`}>{children}</p>
);

const C = {
  g: "var(--color-primary)", // #2F7A5C
  ink: "var(--color-foreground)", // #2E3136
  light: "var(--color-secondary)", // #CFE1D6
  line: "var(--color-border)",
  card: "var(--color-card)",
  muted: "var(--color-muted-foreground)",
};

function Index() {
  const t = useT();
  const [elegidos, setElegidos] = useState<DolorId[]>(["dinero"]);
  const [pulse, setPulse] = useState(0);
  const [preset, setPreset] = useState<DolorId[]>(["dinero"]);

  const toggle = (id: DolorId) => {
    setElegidos((e) => {
      const next = e.includes(id) ? e.filter((x) => x !== id) : [...e, id];
      if (!e.includes(id)) track("seleccion_barra", { fuga: id });
      return next;
    });
    setPulse((p) => p + 1);
  };

  const irADiagnostico = (ids: DolorId[]) => {
    setPreset([...ids]);
    document.getElementById("diagnostico")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen">
      <Nav />
      <main>
        <Hero />

        {/* LA BARRA */}
        <section id="barra" className="relative overflow-hidden bg-paper py-16">
          <NodeMesh pulse={pulse} />
          <div className="relative mx-auto max-w-6xl px-4">
            <Eyebrow>{t({ es: "La barra", en: "The bar" })}</Eyebrow>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t({ es: "¿Qué te duele hoy?", en: "What hurts today?" })}</h2>
            <p className="mt-2 max-w-xl text-muted-foreground">
              {t({
                es: "Escuchamos antes de recetar. Elige uno o varios dolores y preparamos tu diagnóstico.",
                en: "We listen before prescribing. Pick one or more issues and we'll prepare your diagnosis.",
              })}
            </p>
            <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
              <div className="grid gap-3 sm:grid-cols-2">
                {DOLORES.map((d) => {
                  const on = elegidos.includes(d.id);
                  return (
                    <button
                      key={d.id}
                      onClick={() => toggle(d.id)}
                      aria-pressed={on}
                      className={`group rounded-xl border-2 p-5 text-left transition-all hover:-translate-y-0.5 ${
                        on ? "border-primary bg-card shadow-md" : "border-border bg-card/80 hover:border-primary/60"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-display text-lg font-semibold">{t(d.titulo)}</span>
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                            on ? "border-primary bg-primary text-primary-foreground" : "border-border"
                          }`}
                        >
                          {on && <Check className="h-3.5 w-3.5" />}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground">
                        {t({ es: "Fuga", en: "Leak" })}: {t(d.fuga)}
                      </p>
                    </button>
                  );
                })}
              </div>

              <aside className="h-fit rounded-xl border border-dashed border-primary/50 bg-card p-6 lg:sticky lg:top-24" aria-live="polite">
                <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">{t({ es: "Tu pedido", en: "Your order" })}</p>
                {elegidos.length === 0 ? (
                  <p className="mt-4 text-sm text-muted-foreground">{t({ es: "Aún no eliges nada. Toca una tarjeta.", en: "Nothing picked yet. Tap a card." })}</p>
                ) : (
                  <ul className="mt-4 grid gap-4">
                    {elegidos.map((id) => {
                      const d = DOLORES.find((x) => x.id === id);
                      if (!d) return null;
                      return (
                        <li key={id} className="pedido-in border-b border-dashed border-border pb-4 text-sm last:border-0">
                          <p className="font-semibold">{t(d.fuga)}</p>
                          <p className="mt-1">
                            <span className="text-muted-foreground">{t({ es: "Cómo la medimos:", en: "How we measure it:" })}</span> {t(d.solucion)}
                          </p>
                          <p className="mt-1">
                            <span className="text-muted-foreground">{t({ es: "Qué recibes:", en: "What you get:" })}</span> {t(d.recibes)}
                          </p>
                          <p className="mt-1">
                            <span className="text-muted-foreground">{t({ es: "Tiempo:", en: "Time:" })}</span> {t(d.tiempo)}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <Button className="mt-5 w-full" size="lg" disabled={!elegidos.length} onClick={() => irADiagnostico(elegidos)}>
                  {t({ es: "Haz tu diagnóstico", en: "Get your diagnosis" })}
                </Button>
              </aside>
            </div>
          </div>
        </section>

        {/* DIAGNÓSTICO */}
        <section id="diagnostico" className="relative overflow-hidden py-20">
          <div className="relative mx-auto max-w-5xl px-4">
            <Eyebrow>{t({ es: "Diagnóstico", en: "Diagnosis" })}</Eyebrow>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t({ es: "Pide tu prediagnóstico", en: "Request your pre-diagnosis" })}</h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              {t({
                es: "Tres minutos. Obtén tu prediagnóstico al instante y pídenos tu diagnóstico completo gratis.",
                en: "Three minutes. Get your instant pre-diagnosis and ask us for your free complete diagnosis.",
              })}
            </p>
            <PaqueteDiagnostico />

            <div className="mt-8">
              <Diagnostico preset={preset} />
            </div>
          </div>
        </section>


        {/* POR INDUSTRIA, ATERRIZADO */}
        <Industrias onPedir={irADiagnostico} />

        {/* DOS CAMINOS */}
        <DosCaminos />

        {/* CALCULADORA */}
        <Calculadora />

        {/* CÓMO TRABAJAMOS: Entender, Auditar, Mejorar, Medir */}
        <ComoTrabajamos />

        {/* PROMESA ANTI-ALUCINE */}
        <PromesaAntiAlucine />

        {/* NOSOTROS */}
        <Nosotros />

        {/* LA CARTA */}
        <Carta onPedir={irADiagnostico} />

        {/* FUENTES */}
        <Fuentes />

        {/* ASÍ SE VE LO QUE RECIBES */}
        <Demo />

        <Faq />

        <section className="relative overflow-hidden bg-deep py-16 text-deep-foreground">
          <NodeMesh dark />
          <div className="relative mx-auto max-w-3xl px-4 text-center">
            <PilotosBadge dark />
            <h2 className="mt-5 text-3xl font-bold sm:text-4xl">{t({ es: "Probar antes de servir.", en: "Test before serving." })}</h2>
            <p className="mt-4 text-lg opacity-90">
              {t({
                es: "Empezamos con el Diagnóstico Completo gratis: una semana con tus datos reales. Te mostramos dónde pierdes dinero y clientes, y tú decides si seguimos.",
                en: "We start with the free Complete Diagnosis: one week with your real data. We show you where you lose money and customers, and you decide if we continue.",
              })}
            </p>
            <Button asChild size="lg" variant="secondary" className="mt-8 w-full sm:w-auto">
              <a href="#diagnostico">{t({ es: "Haz tu diagnóstico", en: "Get your diagnosis" })}</a>
            </Button>
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppFab />
    </div>
  );
}

/**
 * El Diagnóstico Completo, como un solo paquete. Es lo que se pide desde el
 * formulario: no son tres servicios sueltos ni hay versiones distintas.
 */
function PaqueteDiagnostico() {
  const t = useT();
  const incluye: Bi[] = [
    { es: "Procesos: cómo opera tu negocio hoy y dónde se te va el dinero, el tiempo o los clientes.", en: "Processes: how your business runs today and where money, time or customers slip away." },
    { es: "Adopción de IA: si ya usas IA o un chatbot, qué contesta mal; si no la usas, dónde sí convendría y dónde no.", en: "AI adoption: if you already use AI or a chatbot, what it gets wrong; if you don't, where it would help and where it wouldn't." },
    { es: "Entendimiento de datos: qué datos tienes, dónde están y qué decisiones estás tomando a ciegas.", en: "Data understanding: what data you have, where it sits, and which decisions you're making blindly." },
  ];
  return (
    <div className="mt-8 rounded-2xl border-2 border-primary/30 bg-paper p-6 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-border pb-5">
        <h3 className="font-display text-2xl font-bold">
          {t({ es: "Diagnóstico Completo", en: "Complete Diagnosis" })}
        </h3>
        <p className="flex flex-wrap items-center gap-2 font-mono text-sm">
          <span className="rounded-full bg-primary px-3 py-1 font-semibold text-primary-foreground">
            {t({ es: "Gratis", en: "Free" })}
          </span>
          <span className="text-muted-foreground">{t({ es: "1 semana", en: "1 week" })}</span>
        </p>
      </div>

      <p className="mt-5 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        {t({ es: "Qué revisamos", en: "What we review" })}
      </p>
      <ul className="mt-3 grid gap-3 sm:grid-cols-3">
        {incluye.map((x, i) => (
          <li key={i} className="flex gap-2.5 text-sm">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span>{t(x)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-6 rounded-xl border border-primary/40 bg-card p-5">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
          {t({ es: "Qué recibes al final", en: "What you get at the end" })}
        </p>
        <p className="mt-2 text-base">
          {t({
            es: "Cuánto estás perdiendo, en pesos y trazado a su fuente, y 3 acciones concretas para recuperarlo.",
            en: "How much you're losing, in pesos and traced to its source, plus 3 concrete actions to recover it.",
          })}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          {t({
            es: "Sin cifras inventadas: si un dato no está en tus registros, te lo preguntamos. No garantizamos un ahorro específico.",
            en: "No invented figures: if something isn't in your records, we ask you. We don't guarantee a specific saving.",
          })}
        </p>
      </div>
    </div>
  );
}

function PilotosBadge({ dark = false }: { dark?: boolean }) {
  const t = useT();
  // Se calcula en cada render: el mes que se anuncia es siempre el mes real,
  // así el contador no se queda diciendo "diciembre" cuando ya es enero.
  const p = pilotos();
  const agotado = p.quedan <= 0;
  return (
    <p
      className={`inline-flex flex-wrap items-center justify-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium ${
        dark ? "bg-deep-foreground/10 text-deep-foreground" : "bg-secondary/70 text-deep"
      }`}
    >
      <span className="flex gap-1" aria-hidden="true">
        {Array.from({ length: p.total }, (_, i) => (
          <span
            key={i}
            className={`h-2.5 w-2.5 rounded-full ${i < p.quedan ? (dark ? "bg-secondary" : "bg-primary") : "bg-current opacity-25"}`}
          />
        ))}
      </span>
      {agotado
        ? t({
            es: `Pilotos de ${p.mes.es} completos. Pide tu lugar para ${p.mesSiguiente.es}.`,
            en: `${p.mes.en} pilots are full. Ask for a spot in ${p.mesSiguiente.en}.`,
          })
        : t({
            es: `Pilotos de ${p.mes.es}: quedan ${p.quedan} de ${p.total} lugares`,
            en: `${p.mes.en} pilots: ${p.quedan} of ${p.total} spots left`,
          })}
    </p>
  );
}

function Hero() {
  const t = useT();
  return (
    <section className="relative overflow-hidden pt-28 pb-20 sm:pt-36">
      <NodeMesh />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <h1 className="text-4xl font-bold leading-[1.08] sm:text-5xl lg:text-6xl">
            {t({
              es: "Directo al grano: cuánto dinero pierde tu negocio ",
              en: "Straight to the point: how much money your business loses ",
            })}
            <span className="text-primary">{t({ es: "y dónde.", en: "and where." })}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            {t({
              es: "Dedicados al uso y manejo de datos para accionar y escalar tu negocio. Entendemos tus datos y tus procesos, auditamos dónde pierdes dinero y clientes, y te ayudamos a recuperarlo, con cada número trazado a su fuente.",
              en: "Dedicated to using and managing data to take action and scale your business. We understand your data and processes, audit where you lose money and customers, and help you recover it, with every number traced to its source.",
            })}
          </p>
          <p className="mt-3 text-sm font-medium text-foreground">
            {t({
              es: "Asesores, capacitadores y Growth Partners en datos e IA.",
              en: "Advisors, trainers, and Growth Partners in data and AI.",
            })}
          </p>
          {/* En móvil cada CTA ocupa su propio renglón completo: apretados en una
              sola línea el texto se cortaba y el principal pasaba desapercibido. */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <a href="#diagnostico">{t({ es: "Haz tu diagnóstico", en: "Get your diagnosis" })}</a>
            </Button>
            <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
              <a href="#barra">{t({ es: "Cuéntanos qué te duele", en: "Tell us what hurts" })}</a>
            </Button>
          </div>
          <div className="mt-6">
            <PilotosBadge />
          </div>
        </div>

        <figure className="mx-auto w-full max-w-md">
          <div className="overflow-hidden rounded-2xl border border-border bg-paper p-4 shadow-sm">
            <img
              src="/grain-auditoria-hero.webp"
              alt={t({
                es: "Auditoría de datos Grain Consulting: lupa sobre nodos, documentos y gráficas",
                en: "Grain Consulting data audit: magnifying glass over nodes, documents and charts",
              })}
              className="h-auto w-full rounded-xl object-contain"
              width={800}
              height={600}
            />
          </div>
          <figcaption className="mt-3 text-center text-xs text-muted-foreground">
            {t({
              es: "Cada número trazado a su fuente: notas, hojas de cálculo, chats o POS.",
              en: "Every number traced to its source: notes, spreadsheets, chats or POS.",
            })}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

function Industrias({ onPedir }: { onPedir: (ids: DolorId[]) => void }) {
  const t = useT();
  const industrias: {
    id: string;
    titulo: Bi;
    dolor: Bi;
    medimos: Bi;
    cambia: Bi;
    nota?: Bi;
    dolores: DolorId[];
    Ilus: () => React.ReactElement;
    img?: string;
    imgAlt?: Bi;
  }[] = [
    {
      id: "restaurantes",
      titulo: { es: "Restaurantes y franquicias", en: "Restaurants & franchises" },
      dolor: {
        es: "Merma no medida, porciones desiguales, margen desconocido por platillo y sucursales que rinden menos.",
        en: "Unmeasured waste, uneven portions, unknown margin per dish, and underperforming branches.",
      },
      medimos: {
        es: "Kilos y pesos que se tiran por insumo, costo real de receta contra venta y comparativo turno por turno.",
        en: "Waste in pesos per ingredient, true recipe cost vs. sales, and shift-by-shift branch comparisons.",
      },
      cambia: {
        es: "Compras ajustadas a la venta real del día, ajuste de precios o porciones y reglas para emparejar sucursales.",
        en: "Purchases aligned to real daily sales, repricing or re-portioning, and rules to level up branches.",
      },
      dolores: ["dinero", "margen"],
      Ilus: IlusIndustriaRestaurante,
      img: "/grain-restaurantes.webp",
      imgAlt: {
        es: "Merma en restaurantes: plato medido en báscula para saber cuánto se tira",
        en: "Restaurant waste: a weighed plate to measure how much is thrown away",
      },
    },
    {
      id: "servicio",
      titulo: { es: "Servicio al cliente", en: "Customer service" },
      dolor: {
        es: "Respuestas que fallan o prometen fuera de regla, quejas sin escalar y clientes que no regresan.",
        en: "Replies that fail or overpromise, unescalated complaints, and customers who never return.",
      },
      medimos: {
        es: "Conversaciones con errores reales, tiempos de respuesta y satisfacción (CSAT).",
        en: "Chats with actual errors, response times, and customer satisfaction (CSAT).",
      },
      nota: {
        es: "* El CSAT solo mide a los que contestan; por eso inferimos también a los que no contestan, desde todas las conversaciones.",
        en: "* CSAT only measures those who respond; therefore we also infer silent dissatisfaction across all conversations.",
      },
      cambia: {
        es: "Reglas claras de qué puede contestar tu IA, filtro automático para quejas críticas y menos devoluciones.",
        en: "Clear rules on what AI can say, instant human handoff for critical complaints, and fewer refunds.",
      },
      dolores: ["chatbot", "clientes"],
      Ilus: IlusIndustriaServicio,
      img: "/grain-servicio.webp",
      imgAlt: {
        es: "Servicio al cliente: burbujas de chat que se convierten en checklist con una palomita",
        en: "Customer service: chat bubbles turning into a checklist with a checkmark",
      },
    },
    {
      id: "retail",
      titulo: { es: "Retail y distribución", en: "Retail & distribution" },
      dolor: {
        es: "Faltantes de mercancía o caja, inventario que no cuadra entre almacén y piso, y tiendas desiguales.",
        en: "Stock or cash shortfalls, inventory mismatches between warehouse and store, and uneven branches.",
      },
      medimos: {
        es: "Cruce de ventas cobradas, entradas de proveedor y conteos físicos por sucursal y turno.",
        en: "Cross-check of sales paid, supplier entries, and physical counts by store and shift.",
      },
      cambia: {
        es: "Ubicación exacta de dónde se pierde producto o dinero y alertas semanales de desajuste.",
        en: "Pinpoint where product or cash disappears and weekly mismatch alerts.",
      },
      dolores: ["dinero", "datos"],
      Ilus: IlusIndustriaRetail,
      img: "/grain-retail.webp",
      imgAlt: {
        es: "Retail y distribución: cajas e inventario auditados con lupa",
        en: "Retail and distribution: boxes and inventory audited with a magnifying glass",
      },
    },
    {
      id: "hoteles",
      titulo: { es: "Hoteles y servicios", en: "Hotels & services" },
      dolor: {
        es: "Quejas repetidas que no se corrigen, cancelaciones de última hora y costos por cliente fuera de control.",
        en: "Repeated unresolved complaints, last-minute cancellations, and uncontrolled costs per client.",
      },
      medimos: {
        es: "Motivos de queja por área o turno, recurrencia de reservas y costo operativo por cliente atendido.",
        en: "Complaint drivers by area or shift, booking recurrence, and operating cost per guest.",
      },
      cambia: {
        es: "Corrección de los puntos de fricción que generan cancelaciones y claridad sobre la rentabilidad real.",
        en: "Fixing friction points that drive cancellations and clear visibility of real service margins.",
      },
      dolores: ["clientes", "margen"],
      Ilus: IlusIndustriaHoteles,
      img: "/grain-hoteles.webp",
      imgAlt: {
        es: "Hoteles y servicios: campana de recepción, llave y checklist",
        en: "Hotels and services: reception bell, key and checklist",
      },
    },
    {
      id: "ecommerce",
      titulo: { es: "E-commerce", en: "E-commerce" },
      dolor: {
        es: "Carritos abandonados, devoluciones altas, malas reseñas y costos inflados por canal de venta.",
        en: "Abandoned carts, high returns, negative reviews, and inflated costs per sales channel.",
      },
      medimos: {
        es: "Tasa de devolución por producto, fallas en promesas de entrega y margen neto tras envíos y comisiones.",
        en: "Return rate per product, broken delivery promises, and net margin after shipping and fees.",
      },
      cambia: {
        es: "Reglas de inventario real, menos devoluciones por información confusa y rentabilidad limpia por canal.",
        en: "Real-time stock rules, fewer returns from unclear info, and clean channel profitability.",
      },
      dolores: ["datos", "clientes"],
      Ilus: IlusIndustriaEcommerce,
      img: "/grain-ecommerce.webp",
      imgAlt: {
        es: "E-commerce: carrito y paquete con lupa sobre una gráfica",
        en: "E-commerce: cart and package with a magnifying glass over a chart",
      },
    },
  ];

  return (
    <section id="industrias" className="py-16">
      <div className="mx-auto max-w-6xl px-4">
        <Eyebrow>{t({ es: "Por industria", en: "By industry" })}</Eyebrow>
        <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
          {t({ es: "Cómo ayuda Grain en tu industria", en: "How Grain helps in your industry" })}
        </h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          {t({
            es: "Aterrizado a tu operación real, sin inventar casos ni prometer resultados mágicos.",
            en: "Grounded in your real operation, without inventing cases or promising magic results.",
          })}
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {industrias.map((ind, i) => (
            <Reveal key={ind.id} delay={i * 80} className="flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-6">
              <div>
                {ind.img && (
                  <img
                    src={ind.img}
                    alt={t(ind.imgAlt!)}
                    className="mb-4 h-36 w-full rounded-xl object-cover"
                    width={600}
                    height={400}
                    loading="lazy"
                  />
                )}
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h3 className="font-display text-xl font-bold">{t(ind.titulo)}</h3>
                  <div className="h-12 w-12 shrink-0 rounded-xl bg-paper p-2">
                    <ind.Ilus />
                  </div>
                </div>

                <div className="grid gap-3 text-sm">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t({ es: "Dolor", en: "Pain" })}</p>
                    <p className="mt-0.5">{t(ind.dolor)}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary">{t({ es: "Qué medimos", en: "What we measure" })}</p>
                    <p className="mt-0.5">{t(ind.medimos)}</p>
                    {ind.nota && <p className="mt-1 text-xs italic text-muted-foreground">{t(ind.nota)}</p>}
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-foreground">{t({ es: "Qué cambia", en: "What changes" })}</p>
                    <p className="mt-0.5 text-muted-foreground">{t(ind.cambia)}</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-border pt-4">
                <Button variant="outline" size="sm" className="w-full" onClick={() => onPedir(ind.dolores)}>
                  {t({ es: "Pedir diagnóstico", en: "Request diagnosis" })} <ArrowRight className="ml-2 h-3.5 w-3.5" />
                </Button>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function DosCaminos() {
  const t = useT();
  const caminos: { titulo: Bi; desc: Bi; cta: Bi }[] = [
    {
      titulo: { es: "Restaurantes y franquicias", en: "Restaurants & franchises" },
      desc: {
        es: "Merma por insumo, porciones reales, margen por platillo, comparación entre sucursales y retención de clientes.",
        en: "Waste per ingredient, real portions, margin per dish, branch comparisons, and customer retention.",
      },
      cta: { es: "Haz tu diagnóstico", en: "Get your diagnosis" },
    },
    {
      titulo: { es: "PYMEs en general", en: "SMBs in general" },
      desc: {
        es: "Entrada por servicio al cliente, luego ventas, luego RH, luego toda la empresa. Nunca toda la empresa el día 1. Auditamos tu chatbot o te decimos qué ordenar primero.",
        en: "Start with customer service, then sales, then HR, then the whole company. Never the whole company on day 1. We audit your chatbot or guide what to fix first.",
      },
      cta: { es: "Haz tu diagnóstico", en: "Get your diagnosis" },
    },
  ];
  return (
    <section id="caminos" className="bg-paper py-16">
      <div className="mx-auto max-w-6xl px-4">
        <Eyebrow>{t({ es: "Dos caminos", en: "Two paths" })}</Eyebrow>
        <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
          {t({ es: "Dos caminos, una misma forma de trabajar.", en: "Two paths, one way of working." })}
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {caminos.map((c, i) => (
            <Reveal key={i} delay={i * 120} className="flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-6 sm:p-8">
              <div>
                <h3 className="font-display text-2xl font-bold">{t(c.titulo)}</h3>
                <p className="mt-3 text-muted-foreground">{t(c.desc)}</p>
              </div>
              <div className="mt-6">
                <Button asChild>
                  <a href="#diagnostico">{t(c.cta)}</a>
                </Button>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Calculadora() {
  const t = useT();
  const money = useMoney();
  const [ventas, setVentas] = useState(800000);
  const [suc, setSuc] = useState(1);
  const [pct, setPct] = useState(5);
  const used = useRef(false);
  const touch = () => {
    if (used.current) return;
    used.current = true;
    track("uso_calculadora");
  };
  const r = useMemo(() => {
    const mes = ventas * suc * (pct / 100);
    return { mes, anio: mes * 12, recupera: mes * 0.26 };
  }, [ventas, suc, pct]);
  return (
    <section className="py-12">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-2">
        <div>
          <Eyebrow>{t({ es: "Ejemplo: restaurantes", en: "Example: restaurants" })}</Eyebrow>
          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t({ es: "¿Cuánto se te puede estar yendo?", en: "How much could be slipping away?" })}</h2>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            {t({
              es: "Para PYMEs de servicios el diagnóstico usa tus números reales, no esta calculadora.",
              en: "For service SMBs, the diagnosis uses your real numbers, not this calculator.",
            })}
          </p>
          <div className="mt-8 grid gap-5">
            <div className="grid gap-1.5">
              <Label htmlFor="v">{t({ es: "Ventas mensuales por sucursal (MXN)", en: "Monthly sales per location (MXN)" })}</Label>
              <Input
                id="v"
                inputMode="numeric"
                value={ventas.toLocaleString("es-MX")}
                onChange={(e) => {
                  touch();
                  setVentas(Number(e.target.value.replace(/\D/g, "")) || 0);
                }}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="s">{t({ es: "Número de sucursales", en: "Number of locations" })}</Label>
              <Input
                id="s"
                type="number"
                min={1}
                max={500}
                value={suc}
                onChange={(e) => {
                  touch();
                  setSuc(Math.max(1, Number(e.target.value) || 1));
                }}
              />
            </div>
            <div className="grid gap-3">
              <Label>
                {t({ es: "¿Qué porcentaje crees que se tira o se pierde?", en: "What share do you think is wasted or lost?" })}{" "}
                <span className="font-bold text-primary">{pct}%</span>
              </Label>
              <Slider
                value={[pct]}
                min={1}
                max={20}
                step={0.5}
                onValueChange={([v]) => {
                  touch();
                  setPct(v ?? 5);
                }}
                aria-label={t({ es: "Porcentaje de pérdida", en: "Loss percentage" })}
              />
            </div>
          </div>
        </div>
        <div className="rounded-2xl bg-secondary/50 p-6 sm:p-8">
          <p className="text-sm text-muted-foreground">{t({ es: "Pérdida estimada al mes", en: "Estimated loss per month" })}</p>
          <p className="font-display text-4xl font-bold">
            <CountUp value={r.mes} format={money} immediate />
          </p>
          <p className="mt-4 text-sm text-muted-foreground">{t({ es: "Pérdida estimada al año", en: "Estimated loss per year" })}</p>
          <p className="font-display text-2xl font-semibold">
            <CountUp value={r.anio} format={money} immediate />
          </p>
          <div className="mt-6 rounded-xl bg-card p-5">
            <p className="text-sm text-muted-foreground">
              {t({ es: "Si reduces esa pérdida 26%, podrías recuperar aprox.", en: "If you cut that loss by 26%, you could recover approx." })}
            </p>
            <p className="font-display text-3xl font-bold text-primary">
              <CountUp value={r.recupera} format={money} immediate />{" "}
              <span className="text-base font-medium text-muted-foreground">{t({ es: "al mes", en: "per month" })}</span>
            </p>
          </div>
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
            {t({
              es: "Referencia: en promedio, 114 restaurantes de 12 países redujeron 26% su desperdicio en un año al medirlo (Champions 12.3). Es una estimación; el diagnóstico te da tu número real.",
              en: "Reference: on average, 114 restaurants in 12 countries cut their waste 26% in one year by measuring it (Champions 12.3). This is an estimate; the diagnosis gives you your real number.",
            })}
          </p>
          <figure className="mt-5 overflow-hidden rounded-xl border border-border bg-card p-3">
            <img
              src="/grain-modelado.webp"
              alt={t({
                es: "Modelado y pronóstico: línea de tendencia con pronóstico punteado y lupa sobre un punto",
                en: "Modeling and forecasting: trend line with a dotted forecast and a magnifying glass on one point",
              })}
              className="h-auto w-full rounded-lg object-contain"
              width={600}
              height={400}
              loading="lazy"
            />
            <figcaption className="mt-2 text-center text-xs text-muted-foreground">
              {t({
                es: "Pronóstico con margen de error, no promesas exactas.",
                en: "Forecast with a margin of error, not exact promises.",
              })}
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

function ComoTrabajamos() {
  const t = useT();
  const etapas: { titulo: Bi; desc: Bi; Ilus: () => React.ReactElement }[] = [
    {
      titulo: { es: "1. Entender", en: "1. Understand" },
      desc: {
        es: "Qué datos tienes, dónde están y qué decisiones tomas a ciegas, sin cambiar tu sistema.",
        en: "What data you have, where it sits, and what decisions you make blindly, without changing your system.",
      },
      Ilus: IlusEntender,
    },
    {
      titulo: { es: "2. Auditar", en: "2. Audit" },
      desc: {
        es: "Dónde se pierde dinero, clientes y tiempo, con cada número trazado a su fuente, y dónde tu IA se equivoca o expone datos.",
        en: "Where money, customers and time are lost, with every figure traced to its source, and where your AI errs or exposes data.",
      },
      Ilus: IlusAuditar,
    },
    {
      titulo: { es: "3. Mejorar", en: "3. Improve" },
      desc: {
        es: "Reglas claras, 3 acciones concretas y capacitación al equipo para que el cambio se sostenga.",
        en: "Clear rules, 3 concrete actions, and team training so the improvement sticks.",
      },
      Ilus: IlusMejorar,
    },
    {
      titulo: { es: "4. Medir", en: "4. Measure" },
      desc: {
        es: "Una métrica base, revisada cada semana, para comprobar si de verdad se está recuperando dinero y clientes.",
        en: "One baseline metric, reviewed every week, to verify if money and customers are truly being recovered.",
      },
      Ilus: IlusMedir,
    },
  ];
  return (
    <section id="como" className="bg-paper py-16">
      <div className="mx-auto max-w-6xl px-4">
        <Eyebrow>{t({ es: "En preparación", en: "In preparation" })}</Eyebrow>
        <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t({ es: "Cómo trabajamos", en: "How we work" })}</h2>
        <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {etapas.map(({ titulo, desc, Ilus }, i) => (
            <li key={i}>
              <Reveal delay={i * 120} className="flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-6">
                <div>
                  <div className="mb-5 h-24 w-full rounded-xl bg-paper p-3">
                    <Ilus />
                  </div>
                  <p className="font-display text-lg font-semibold">{t(titulo)}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{t(desc)}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function PromesaAntiAlucine() {
  const t = useT();
  return (
    <section className="border-y border-border bg-secondary/40 py-14">
      <div className="mx-auto max-w-4xl px-4 text-center">
        <Eyebrow>{t({ es: "Regla de la casa", en: "House rule" })}</Eyebrow>
        <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
          {t({ es: "“No servimos lo que no está en la comanda.”", en: "“We don't serve what's not on the ticket.”" })}
        </h2>
        <p className="mt-3 text-base text-muted-foreground sm:text-lg">
          {t({
            es: "Si no está en tus datos, no lo inventamos: te lo preguntamos. Cada cifra que entregamos tiene su fuente y su regla clara.",
            en: "If it's not in your data, we don't invent it: we ask you. Every figure we deliver is traced to its source with clear rules.",
          })}
        </p>
      </div>
    </section>
  );
}

function Nosotros() {
  const t = useT();
  const bloques: { Icon: typeof Compass; titulo: Bi; texto: Bi }[] = [
    {
      Icon: Compass,
      titulo: { es: "Misión", en: "Mission" },
      texto: {
        es: "Que un negocio entienda sus datos y sus procesos, y sepa cuánto dinero y cuántos clientes está perdiendo, y dónde, para recuperarlo.",
        en: "Help businesses understand their data and processes, and know how much money and customers they are losing, and where, to recover it.",
      },
    },
    {
      Icon: Eye,
      titulo: { es: "Visión", en: "Vision" },
      texto: {
        es: "Que cualquier negocio en Latinoamérica tome decisiones sobre evidencia trazada a sus datos reales, sin cajas negras ni promesas mágicas.",
        en: "That businesses in Latin America make decisions on evidence traced to their real data, with no black boxes or magic claims.",
      },
    },
    {
      Icon: ShieldCheck,
      titulo: { es: "Valores", en: "Values" },
      texto: {
        es: "Directo al grano · Claridad antes que complejidad · Cero cifras inventadas · Confidencialidad.",
        en: "Straight to the grain · Clarity over complexity · Zero invented figures · Confidentiality.",
      },
    },
  ];
  return (
    <section id="nosotros" className="relative overflow-hidden py-16">
      <NodeMesh />
      <div className="relative mx-auto max-w-6xl px-4">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-end">
          <div>
            <Eyebrow>{t({ es: "Nosotros", en: "About us" })}</Eyebrow>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t({ es: "Asesoría, capacitación y Growth Partner", en: "Advisory, training, and Growth Partner" })}</h2>
          </div>
          <p className="text-lg text-muted-foreground">
            {t({
              es: "Grain Consulting es asesoría, capacitación y Growth Partner de tu negocio. Trabajamos de la mano contigo y tu equipo, y cada proyecto lo lleva directamente Emiliano Bermúdez, fundador de Grain.",
              en: "Grain Consulting is advisory, training, and Growth Partner for your business. We work hand-in-hand with you and your team, and every project is led directly by Emiliano Bermúdez, Grain's founder.",
            })}
          </p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {bloques.map(({ Icon, titulo, texto }, i) => (
            <Reveal key={i} delay={i * 120} className="h-full rounded-2xl border border-border bg-card p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-deep">
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-4 font-display text-lg font-semibold">{t(titulo)}</p>
              <p className="mt-2 text-muted-foreground">{t(texto)}</p>
            </Reveal>
          ))}
        </div>
        <p className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
          <Handshake className="h-4 w-4 text-primary" />{" "}
          {t({ es: "Firmamos confidencialidad con cada cliente. Tus números son tuyos.", en: "We sign an NDA with every client. Your numbers are yours." })}
        </p>
      </div>
    </section>
  );
}

function Carta({ onPedir }: { onPedir: (ids: DolorId[]) => void }) {
  const t = useT();
  return (
    <section id="carta" className="bg-paper py-16">
      <div className="mx-auto max-w-3xl px-4">
        <div className="rounded-sm border-4 border-double border-deep/40 bg-card px-6 py-10 sm:px-12">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.35em] text-primary">
            {t({ es: "Grain · Servicios claros", en: "Grain · Clear services" })}
          </p>
          <h2 className="mt-2 text-center text-4xl font-bold">{t({ es: "La carta", en: "The menu" })}</h2>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            {t({ es: "Todos los servicios se cotizan según el alcance y tamaño de tu operación.", en: "All services are quoted based on your operation's scope and size." })}
          </p>
          <ul className="mt-10 grid gap-8">
            {SERVICIOS_CARTA.map((it) => (
              <li key={it.id}>
                <div className="flex items-baseline">
                  <span className="font-display text-xl font-semibold">{t(it.nombre)}</span>
                  <span className="dotted-leader" />
                  <span className="text-right font-mono text-sm">
                    {t(it.tiempo)} · {t({ es: "A cotizar", en: "Quote" })}
                  </span>
                </div>
                {it.badge && (
                  <span className="mt-1 inline-block rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
                    {t(it.badge)}
                  </span>
                )}
                <p className="mt-2 text-muted-foreground">{t(it.desc)}</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm italic">
                    <span className="font-semibold not-italic">{t({ es: "Notas", en: "Notes" })}:</span> {t(it.notas)}
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      track("pedido_carta", { servicio: it.id });
                      onPedir(it.dolores);
                    }}
                  >
                    {t({ es: "Pedir", en: "Order" })}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Fuentes() {
  const t = useT();
  const items: Bi[] = [
    { es: "Libreta", en: "Notebook" },
    { es: "Excel", en: "Spreadsheets" },
    { es: "Caja registradora", en: "Cash register" },
    { es: "Punto de venta (POS)", en: "Point of sale (POS)" },
    { es: "CRM", en: "CRM" },
    { es: "ERP", en: "ERP" },
    { es: "Reseñas", en: "Reviews" },
    { es: "Facturas", en: "Invoices" },
    { es: "Chats y WhatsApp", en: "Chats & WhatsApp" },
    { es: "Apps de delivery", en: "Delivery apps" },
  ];
  const row = items.map((x) => t(x));
  return (
    <section className="overflow-hidden bg-secondary/50 py-12">
      <div className="mx-auto max-w-6xl px-4 text-center">
        <h2 className="text-3xl font-bold sm:text-4xl">{t({ es: "Trabajamos con lo que ya tienes", en: "We work with what you already have" })}</h2>
        <p className="mt-3 text-lg text-muted-foreground">{t({ es: "Trabajamos con el sistema que ya tienes.", en: "We work with the system you already have." })}</p>
      </div>
      <div className="marquee mt-10" aria-label={row.join(", ")}>
        <ul className="marquee-track" aria-hidden="true">
          {[...row, ...row].map((x, i) => (
            <li key={i} className="shrink-0 rounded-full border border-primary/30 bg-card px-5 py-2 font-medium">
              {x}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Demo() {
  const t = useT();
  const money = useMoney();
  const [ref, seen] = useInView<HTMLDivElement>(0.3);
  const [refPyme, seenPyme] = useInView<HTMLDivElement>(0.3);
  const max = Math.max(...EJEMPLO.sucursales.map((s) => s.merma));
  const maxFallas = Math.max(...EJEMPLO_PYME.fallas.map((f) => f.casos));

  return (
    <section className="py-16">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-3xl font-bold sm:text-4xl">{t({ es: "Así se ve lo que recibes", en: "This is what you get" })}</h2>
        <p className="mt-2 text-muted-foreground">
          {t({
            es: "Dos ejemplos con datos ficticios: un restaurante con 3 sucursales y el servicio al cliente de una PYME.",
            en: "Two examples with fictional data: a 3-location restaurant and an SMB's customer service.",
          })}
        </p>

        {/* EJEMPLO 1: Restaurante con Ticket de Comanda */}
        <div ref={ref} className="relative mt-8 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
          <span className="absolute right-4 top-4 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-deep">
            {t({ es: "Restaurante de ejemplo, datos ficticios", en: "Sample restaurant, fictional data" })}
          </span>
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-primary">
            {t({ es: "Ejemplo 1 · Restaurante (3 sucursales)", en: "Example 1 · Restaurant (3 locations)" })}
          </p>

          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.9fr]">
            <div>
              <div className="grid gap-4 pt-6 sm:grid-cols-3 sm:pt-0">
                <div className="rounded-xl bg-muted p-4">
                  <p className="text-xs text-muted-foreground">{t({ es: "Merma de más en Sur", en: "Extra waste in South" })}</p>
                  <p className="mt-1 font-display text-xl font-bold">
                    <CountUp value={EJEMPLO.mermaDeMas} format={money} />
                    {t({ es: "/mes", en: "/mo" })}
                  </p>
                </div>
                <div className="rounded-xl bg-muted p-4">
                  <p className="text-xs text-muted-foreground">{t({ es: "Platillo con margen bajo", en: "Low-margin dish" })}</p>
                  <p className="mt-1 font-display text-xl font-bold">
                    {t({ es: EJEMPLO.platillo.nombre, en: "Steak" })} · {EJEMPLO.platillo.margen}%{" "}
                    <span className="text-sm font-medium text-muted-foreground">vs {EJEMPLO.platillo.menu}%</span>
                  </p>
                </div>
                <div className="rounded-xl bg-muted p-4">
                  <p className="text-xs text-muted-foreground">{t({ es: "Recuperable al mes", en: "Recoverable per month" })}</p>
                  <p className="mt-1 font-display text-xl font-bold text-primary">
                    ≈<CountUp value={EJEMPLO.recuperable} format={money} />
                  </p>
                </div>
              </div>

              <p className="mt-8 text-sm font-semibold">{t({ es: "Merma por sucursal al mes", en: "Monthly waste by location" })}</p>
              <div className="mt-3 grid gap-3">
                {EJEMPLO.sucursales.map((s, i) => {
                  const nombre = t({ es: s.nombre, en: s.nombre === "Centro" ? "Downtown" : s.nombre === "Norte" ? "North" : "South" });
                  const alto = s.merma === max;
                  return (
                    <div key={s.nombre} className="flex items-center gap-3 text-sm">
                      <span className="w-20 shrink-0">{nombre}</span>
                      <div className="h-6 flex-1 rounded bg-muted">
                        <div
                          className={`h-6 rounded ${alto ? "bg-foreground" : "bg-primary"}`}
                          style={{ width: seen ? `${(s.merma / max) * 100}%` : "0%", transition: `width 1s cubic-bezier(.2,.7,.2,1) ${i * 0.15}s` }}
                        />
                      </div>
                      <span className="w-20 shrink-0 text-right font-mono">{money(s.merma)}</span>
                    </div>
                  );
                })}
              </div>

              <p className="mt-6 rounded-lg bg-secondary/50 p-3 text-sm">
                <span className="font-semibold">{t({ es: "Acción sugerida:", en: "Suggested action:" })}</span>{" "}
                {t({
                  es: "En Sur, ajustar la compra de carne y aguacate a la venta real por día; tira casi el doble que las otras dos sucursales.",
                  en: "In South, match meat and avocado purchases to actual daily sales; it wastes almost twice as much as the other two locations.",
                })}
              </p>
            </div>

            <figure className="mx-auto w-full max-w-sm self-center">
              <Ticket
                className="rotate-1"
                header={t({ es: "COMANDA · EJEMPLO", en: "TICKET · SAMPLE" })}
                step={0.45}
                rows={[
                  { kind: "item", label: t({ es: "Merma de más, Sur", en: "Extra waste, South" }), value: money(EJEMPLO.mermaDeMas) },
                  { kind: "item", label: t({ es: "Margen bajo, Arrachera", en: "Low margin, Steak" }), value: money(EJEMPLO.margenBajo) },
                  { kind: "sep" },
                  { kind: "total", label: t({ es: "Recuperable al mes", en: "Recoverable per month" }), value: `≈${money(EJEMPLO.recuperable)}` },
                ]}
              />
              <figcaption className="mt-3 text-center text-xs text-muted-foreground">
                {t({ es: "Recibo de evidencia · Restaurante de ejemplo, datos ficticios", en: "Evidence ticket · Sample restaurant, fictional data" })}
              </figcaption>
            </figure>
          </div>
        </div>

        {/* EJEMPLO 2: PYME Servicio al Cliente / Auditoría de IA */}
        <div ref={refPyme} className="relative mt-8 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
          <span className="absolute right-4 top-4 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-deep">
            {t({ es: "Datos de ejemplo, ficticios", en: "Fictional sample data" })}
          </span>
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-primary">
            {t({ es: "Ejemplo 2 · PYME (Servicio al cliente / Auditoría de IA)", en: "Example 2 · SMB (Customer service / AI Audit)" })}
          </p>

          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.9fr]">
            <div>
              <div className="grid gap-4 pt-6 sm:grid-cols-3 sm:pt-0">
                <div className="rounded-xl bg-muted p-4">
                  <p className="text-xs text-muted-foreground">{t({ es: "Conversaciones revisadas", en: "Conversations reviewed" })}</p>
                  <p className="mt-1 font-display text-xl font-bold">{EJEMPLO_PYME.conversaciones.toLocaleString("es-MX")}</p>
                </div>
                <div className="rounded-xl bg-muted p-4">
                  <p className="text-xs text-muted-foreground">{t({ es: "Respuestas que fallan", en: "Replies that fail" })}</p>
                  <p className="mt-1 font-display text-xl font-bold">
                    {EJEMPLO_PYME.respuestasFallan} <span className="text-sm font-medium text-muted-foreground">(12%)</span>
                  </p>
                </div>
                <div className="rounded-xl bg-muted p-4">
                  <p className="text-xs text-muted-foreground">{t({ es: "Costo estimado al mes", en: "Estimated monthly cost" })}</p>
                  <p className="mt-1 font-display text-xl font-bold text-primary">
                    ≈<CountUp value={EJEMPLO_PYME.costoMensual} format={money} />
                  </p>
                </div>
              </div>

              <p className="mt-8 text-sm font-semibold">
                {t({ es: "Dónde se equivoca el chatbot (casos al mes, datos ficticios)", en: "Where the chatbot goes wrong (monthly cases, fictional data)" })}
              </p>
              <div className="mt-3 grid gap-3">
                {EJEMPLO_PYME.fallas.map((f, i) => (
                  <div key={i} className="grid gap-1 text-sm sm:grid-cols-[minmax(0,1.2fr)_1fr_64px] sm:items-center sm:gap-3">
                    <span>{t(f.motivo)}</span>
                    <div className="h-5 rounded bg-muted">
                      <div
                        className={`h-5 rounded ${i === 0 ? "bg-foreground" : "bg-primary"}`}
                        style={{ width: seenPyme ? `${(f.casos / maxFallas) * 100}%` : "0%", transition: `width 1s cubic-bezier(.2,.7,.2,1) ${i * 0.15}s` }}
                      />
                    </div>
                    <span className="font-mono sm:text-right">
                      {f.casos} {t({ es: "casos", en: "cases" })}
                    </span>
                  </div>
                ))}
              </div>

              <p className="mt-6 rounded-lg bg-secondary/50 p-3 text-sm">
                <span className="font-semibold">{t({ es: "Acción sugerida:", en: "Suggested action:" })}</span>{" "}
                {t({
                  es: "Agregar una regla explícita de precios y tiempos de entrega vigentes, y pasar a una persona cualquier queja de reembolso antes de contestar.",
                  en: "Add an explicit rule for current prices and delivery times, and hand any refund complaint to a person before replying.",
                })}
              </p>
            </div>

            <figure className="mx-auto flex w-full max-w-sm flex-col justify-center">
              <div className="overflow-hidden rounded-xl border border-border bg-paper p-3">
                <img
                  src="/grain-servicio-cliente.webp"
                  alt={t({
                    es: "Auditoría de servicio al cliente e IA: burbujas de chat, verificación y control",
                    en: "Customer service and AI audit: chat bubbles, verification checklist and control",
                  })}
                  className="h-auto w-full rounded-lg object-contain"
                  width={600}
                  height={450}
                />
              </div>
              <figcaption className="mt-3 text-center text-xs text-muted-foreground">
                {t({
                  es: "La receta = las reglas que manda la IA. Las personas deciden en los casos críticos.",
                  en: "The recipe = the rules governing the AI. People decide on critical cases.",
                })}
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const t = useT();
  // Solo las preguntas que alguien se hace de verdad antes de dejar sus datos.
  // No se agregan más "por llenar": cada una tiene que ser relevante para decidir.
  const qs: [Bi, Bi][] = [
    [
      { es: "¿Cuánto cuesta el diagnóstico?", en: "How much does the diagnosis cost?" },
      {
        es: "Nada. El prediagnóstico en línea y el diagnóstico completo son gratis. Si después quieres que sigamos trabajando juntos, eso se cotiza aparte según el alcance, y lo decides tú.",
        en: "Nothing. The online pre-diagnosis and the complete diagnosis are free. If you then want us to keep working together, that is quoted separately based on scope, and it's your call.",
      },
    ],
    [
      { es: "¿Qué datos necesitan de mi negocio?", en: "What data do you need from my business?" },
      {
        es: "Lo que ya tengas, como lo tengas: ventas, compras, inventario, conversaciones de atención o reseñas. Sirve una libreta, un Excel, un reporte exportado de tu punto de venta o tus chats de WhatsApp. No te pedimos datos personales de tus clientes ni de tus empleados.",
        en: "Whatever you already have, however you have it: sales, purchases, inventory, support chats or reviews. A notebook, a spreadsheet, an export from your POS or your WhatsApp chats all work. We don't ask for your customers' or employees' personal data.",
      },
    ],
    [
      { es: "¿Firman confidencialidad?", en: "Do you sign a confidentiality agreement?" },
      {
        es: "Sí. Firmamos un acuerdo de confidencialidad antes de ver tus datos, cuando tú lo pidas o al iniciar el diagnóstico. Tus números son tuyos: no los vendemos, no los compartimos y no citamos tu caso sin tu autorización por escrito.",
        en: "Yes. We sign an NDA before looking at your data, whenever you ask or when the diagnosis starts. Your numbers are yours: we don't sell them, don't share them, and don't cite your case without your written authorization.",
      },
    ],
    [
      { es: "¿Cuánto tarda?", en: "How long does it take?" },
      {
        es: "El prediagnóstico en línea es inmediato. El diagnóstico completo toma una semana desde que tenemos tus datos, y te contactamos en máximo 2 días hábiles después de que mandas tu solicitud.",
        en: "The online pre-diagnosis is immediate. The complete diagnosis takes one week from the moment we have your data, and we contact you within 2 business days after you send your request.",
      },
    ],
    [
      { es: "¿Tengo que cambiar mi sistema?", en: "Do I have to change my system?" },
      {
        es: "No. Grain es asesoría, no un programa que tengas que instalar. Trabajamos con lo que ya usas y no te pedimos migrar nada para empezar.",
        en: "No. Grain is advisory, not software you have to install. We work with what you already use, and we don't ask you to migrate anything to get started.",
      },
    ],
  ];
  return (
    <section className="py-16">
      <div className="mx-auto max-w-3xl px-4">
        <h2 className="text-3xl font-bold sm:text-4xl">{t({ es: "Preguntas frecuentes", en: "Frequently asked questions" })}</h2>
        <Accordion type="single" collapsible className="mt-8">
          {qs.map(([q, a], i) => (
            <AccordionItem key={i} value={`q${i}`}>
              <AccordionTrigger className="text-left text-base">{t(q)}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{t(a)}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

/* ── Ilustraciones SVG en línea (Paleta Grain: #2F7A5C, #2E3136, #CFE1D6) ── */

function IlusDatos() {
  return (
    <svg viewBox="0 0 240 180" className="h-full w-full" aria-hidden="true">
      <g transform="rotate(-6 70 90)">
        <rect x="22" y="28" width="96" height="124" rx="4" fill={C.card} stroke={C.line} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1="32" x2={i % 2 ? 96 : 108} y1={48 + i * 16} y2={48 + i * 16} stroke={C.light} strokeWidth="5" strokeLinecap="round" />
        ))}
      </g>
      <g transform="rotate(5 170 90)">
        <rect x="120" y="22" width="90" height="70" rx="4" fill={C.card} stroke={C.line} />
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <rect key={`${r}${c}`} x={128 + c * 27} y={32 + r * 18} width="22" height="11" rx="2" fill={c === 0 ? C.light : C.line} />
          )),
        )}
      </g>
      <g transform="rotate(-3 170 140)">
        <rect x="128" y="104" width="86" height="52" rx="10" fill={C.card} stroke={C.line} />
        <text x="140" y="126" fontSize="11" fill={C.muted} fontFamily="ui-monospace, monospace">
          ★★★☆☆
        </text>
        <line x1="140" x2="200" y1="140" y2="140" stroke={C.light} strokeWidth="5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function IlusCruce() {
  const nodes = [
    [40, 40],
    [40, 90],
    [40, 140],
    [120, 65],
    [120, 115],
    [200, 90],
  ] as const;
  const edges = [
    [0, 3],
    [1, 3],
    [1, 4],
    [2, 4],
    [3, 5],
    [4, 5],
  ] as const;
  return (
    <svg viewBox="0 0 240 180" className="h-full w-full" aria-hidden="true">
      {edges.map(([a, b], i) => (
        <line
          key={i}
          className="draw-line"
          style={{ animationDelay: `${i * 0.15}s` }}
          x1={nodes[a][0]}
          y1={nodes[a][1]}
          x2={nodes[b][0]}
          y2={nodes[b][1]}
          stroke={C.g}
          strokeWidth="2"
        />
      ))}
      {nodes.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === 5 ? 11 : 7} fill={i === 5 ? C.ink : C.g} />
      ))}
      {[
        ["Ventas", 40, 22],
        ["Compras", 40, 72],
        ["Chats", 40, 162],
      ].map(([l, x, y]) => (
        <text key={l as string} x={(x as number) + 12} y={y as number} fontSize="10" fill={C.muted} fontFamily="ui-monospace, monospace">
          {l as string}
        </text>
      ))}
      <text x="176" y="118" fontSize="10" fill={C.ink} fontFamily="ui-monospace, monospace">
        fuga
      </text>
    </svg>
  );
}

function IlusDecision() {
  const [ref, seen] = useInView<SVGSVGElement>(0.4);
  const bars = [49, 51, 94];
  return (
    <svg ref={ref} viewBox="0 0 240 180" className="h-full w-full" aria-hidden="true">
      <line x1="30" x2="220" y1="150" y2="150" stroke={C.line} />
      {bars.map((v, i) => {
        const h = seen ? v * 1.2 : 0;
        return (
          <rect
            key={i}
            x={50 + i * 60}
            y={150 - h}
            width="34"
            height={h}
            rx="3"
            fill={i === 2 ? C.ink : C.g}
            style={{ transition: `all .9s cubic-bezier(.2,.7,.2,1) ${i * 0.12}s` }}
          />
        );
      })}
      {["Centro", "Norte", "Sur"].map((l, i) => (
        <text key={l} x={67 + i * 60} y="166" fontSize="10" textAnchor="middle" fill={C.muted} fontFamily="ui-monospace, monospace">
          {l}
        </text>
      ))}
      <rect x="128" y="10" width="100" height="26" rx="13" fill={C.light} />
      <text x="178" y="27" fontSize="10" textAnchor="middle" fill={C.ink} fontFamily="ui-monospace, monospace">
        regla clara
      </text>
    </svg>
  );
}

function IlusEntender() {
  return (
    <svg viewBox="0 0 180 72" className="h-full w-full" aria-hidden="true">
      <rect x="14" y="14" width="38" height="44" rx="4" fill={C.card} stroke={C.line} />
      <line x1="22" y1="28" x2="44" y2="28" stroke={C.light} strokeWidth="4" strokeLinecap="round" />
      <line x1="22" y1="40" x2="38" y2="40" stroke={C.line} strokeWidth="4" strokeLinecap="round" />
      <path d="M58 36 L82 36" stroke={C.g} strokeWidth="2" strokeDasharray="3 3" />
      <circle cx="96" cy="36" r="14" fill={C.light} stroke={C.g} strokeWidth="2" />
      <path d="M110 36 L134 36" stroke={C.g} strokeWidth="2" />
      <rect x="136" y="22" width="30" height="28" rx="4" fill={C.g} />
      <circle cx="151" cy="36" r="5" fill={C.card} />
    </svg>
  );
}

function IlusAuditar() {
  return (
    <svg viewBox="0 0 180 72" className="h-full w-full" aria-hidden="true">
      <line x1="20" y1="54" x2="160" y2="54" stroke={C.line} strokeWidth="2" />
      <rect x="30" y="34" width="18" height="20" rx="2" fill={C.light} />
      <rect x="62" y="20" width="18" height="34" rx="2" fill={C.g} />
      <rect x="94" y="38" width="18" height="16" rx="2" fill={C.ink} />
      <circle cx="103" cy="28" r="16" fill="none" stroke={C.g} strokeWidth="3" />
      <line x1="115" y1="40" x2="130" y2="55" stroke={C.g} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function IlusMejorar() {
  return (
    <svg viewBox="0 0 180 72" className="h-full w-full" aria-hidden="true">
      <rect x="28" y="10" width="124" height="52" rx="6" fill={C.card} stroke={C.line} />
      <circle cx="48" cy="26" r="6" fill={C.g} />
      <line x1="62" y1="26" x2="136" y2="26" stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
      <circle cx="48" cy="46" r="6" fill={C.light} stroke={C.g} strokeWidth="2" />
      <line x1="62" y1="46" x2="116" y2="46" stroke={C.muted} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function IlusMedir() {
  return (
    <svg viewBox="0 0 180 72" className="h-full w-full" aria-hidden="true">
      <polyline points="24,52 58,42 92,46 126,26 156,18" fill="none" stroke={C.g} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {[
        [24, 52],
        [58, 42],
        [92, 46],
        [126, 26],
        [156, 18],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="4.5" fill={i === 4 ? C.ink : C.card} stroke={C.g} strokeWidth="2.5" />
      ))}
    </svg>
  );
}

function IlusIndustriaRestaurante() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      <rect x="8" y="6" width="24" height="28" rx="3" fill={C.card} stroke={C.g} strokeWidth="2" />
      <line x1="14" y1="14" x2="26" y2="14" stroke={C.g} strokeWidth="2" strokeLinecap="round" />
      <line x1="14" y1="20" x2="26" y2="20" stroke={C.light} strokeWidth="2" strokeLinecap="round" />
      <line x1="14" y1="26" x2="21" y2="26" stroke={C.ink} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function IlusIndustriaServicio() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      <rect x="6" y="8" width="22" height="14" rx="4" fill={C.light} stroke={C.g} strokeWidth="1.5" />
      <rect x="12" y="18" width="22" height="14" rx="4" fill={C.g} />
      <circle cx="19" cy="25" r="1.5" fill={C.card} />
      <circle cx="24" cy="25" r="1.5" fill={C.card} />
      <circle cx="29" cy="25" r="1.5" fill={C.card} />
    </svg>
  );
}

function IlusIndustriaRetail() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      <rect x="8" y="20" width="6" height="12" rx="1" fill={C.light} />
      <rect x="17" y="12" width="6" height="20" rx="1" fill={C.g} />
      <rect x="26" y="16" width="6" height="16" rx="1" fill={C.ink} />
    </svg>
  );
}

function IlusIndustriaHoteles() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      <path d="M20 7 L31 14 L31 23 C31 29 25 33 20 35 C15 33 9 29 9 23 L9 14 Z" fill={C.light} stroke={C.g} strokeWidth="2" />
      <polyline points="15,20 19,24 26,17" fill="none" stroke={C.ink} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IlusIndustriaEcommerce() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      <circle cx="20" cy="20" r="12" fill="none" stroke={C.g} strokeWidth="2" />
      <polyline points="14,22 18,18 22,21 27,14" fill="none" stroke={C.ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
