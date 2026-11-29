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
import { DOLORES, EJEMPLO, EJEMPLO_PYME, PILOTOS, PRECIOS, SITE_URL, type DolorId } from "@/lib/grain-data";
import { useMoney, useT, type Bi } from "@/lib/i18n";
import { track } from "@/lib/analytics";
import { Check, Compass, Eye, Handshake, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Grain Consulting · Cuánto dinero pierde tu negocio y dónde" },
      { name: "description", content: "Medimos merma, porciones, margen por platillo, faltantes y lo que dicen tus clientes, y te decimos qué hacer, en pesos. Especialistas en restaurantes y franquicias." },
      { property: "og:title", content: "Grain Consulting · Directo al punto" },
      { property: "og:description", content: "Cuánto dinero pierde tu negocio y dónde. Pide tu diagnóstico." },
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

function Index() {
  const t = useT();
  const [elegidos, setElegidos] = useState<DolorId[]>(["merma"]);
  const [pulse, setPulse] = useState(0);
  const [preset, setPreset] = useState<DolorId[]>(["merma"]);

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
        <section id="barra" className="relative overflow-hidden bg-paper py-20">
          <NodeMesh pulse={pulse} />
          <div className="relative mx-auto max-w-6xl px-4">
            <Eyebrow>{t({ es: "La barra", en: "The bar" })}</Eyebrow>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t({ es: "¿Qué te duele hoy?", en: "What hurts today?" })}</h2>
            <p className="mt-2 max-w-xl text-muted-foreground">{t({ es: "Elige uno o varios. Te preparamos tu pedido.", en: "Pick one or more. We'll prepare your order." })}</p>
            <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
              <div className="grid gap-3 sm:grid-cols-2">
                {DOLORES.map((d) => {
                  const on = elegidos.includes(d.id);
                  return (
                    <button key={d.id} onClick={() => toggle(d.id)} aria-pressed={on}
                      className={`group rounded-xl border-2 p-5 text-left transition-all hover:-translate-y-0.5 ${on ? "border-primary bg-card shadow-md" : "border-border bg-card/80 hover:border-primary/60"}`}>
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-display text-lg font-semibold">{t(d.titulo)}</span>
                        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>{on && <Check className="h-3.5 w-3.5" />}</span>
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground">{t({ es: "Fuga", en: "Leak" })}: {t(d.fuga)}</p>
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
                          <p className="mt-1"><span className="text-muted-foreground">{t({ es: "Cómo la medimos:", en: "How we measure it:" })}</span> {t(d.solucion)}</p>
                          <p className="mt-1"><span className="text-muted-foreground">{t({ es: "Qué recibes:", en: "What you get:" })}</span> {t(d.recibes)}</p>
                          <p className="mt-1"><span className="text-muted-foreground">{t({ es: "Tiempo:", en: "Time:" })}</span> {t(d.tiempo)}</p>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <Button className="mt-5 w-full" size="lg" disabled={!elegidos.length} onClick={() => irADiagnostico(elegidos)}>
                  {t({ es: "Pedir mi diagnóstico", en: "Order my diagnosis" })}
                </Button>
              </aside>
            </div>
          </div>
        </section>

        <DosCaminos />
        <Calculadora />
        <PorQueImporta />
        <ComoLeemos />

        {/* Cómo trabajamos */}
        <section id="como" className="py-20">
          <div className="mx-auto max-w-6xl px-4">
            <Eyebrow>{t({ es: "En preparación", en: "In preparation" })}</Eyebrow>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t({ es: "Cómo trabajamos", en: "How we work" })}</h2>
            <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {([
                [{ es: "Entender", en: "Understand" }, { es: "Cómo trabajan de verdad, con sus datos como estén.", en: "How you actually work, with your data as it is." }],
                [{ es: "Auditar", en: "Audit" }, { es: "Decisiones, retorno y procesos, con evidencia trazada.", en: "Decisions, return and processes, with traced evidence." }],
                [{ es: "Mejorar", en: "Improve" }, { es: "Reglas claras y 3 acciones concretas.", en: "Clear rules and 3 concrete actions." }],
                [{ es: "Medir", en: "Measure" }, { es: "Una métrica base, medida cada semana por WhatsApp.", en: "One baseline metric, measured every week on WhatsApp." }],
              ] as [Bi, Bi][]).map(([title, desc], i) => (
                <li key={i}>
                  <Reveal delay={i * 120} className="h-full rounded-xl border border-border bg-card p-6">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary font-display font-bold text-deep">{i + 1}</span>
                    <p className="mt-4 font-display text-lg font-semibold">{t(title)}</p>
                    <p className="mt-1 text-muted-foreground">{t(desc)}</p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <Nosotros />
        <Carta onPedir={irADiagnostico} />
        <Fuentes />
        <Demo />

        {/* Diagnóstico */}
        <section id="diagnostico" className="relative overflow-hidden py-20">
          <div className="relative mx-auto max-w-5xl px-4">
            <Eyebrow>{t({ es: "Diagnóstico", en: "Diagnosis" })}</Eyebrow>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t({ es: "Pide tu diagnóstico", en: "Order your diagnosis" })}</h2>
            <p className="mt-2 text-muted-foreground">{t({ es: "Dos minutos. Te imprimimos tu comanda al instante.", en: "Two minutes. We print your order ticket instantly." })}</p>
            <div className="mt-8"><Diagnostico preset={preset} /></div>
          </div>
        </section>

        {/* Otros sectores */}
        <section className="border-y border-border bg-paper py-16">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-2xl font-bold sm:text-3xl">{t({ es: "La especialidad es restaurantes. La carta tiene más.", en: "Restaurants are our specialty. The menu has more." })}</h2>
            <ul className="mt-6 flex flex-wrap gap-3">
              {([["Retail", "Retail"], ["Distribución", "Distribution"], ["Hoteles", "Hotels"], ["Servicios", "Services"], ["E-commerce", "E-commerce"]] as const).map(([es, en]) => (
                <li key={es} className="rounded-md bg-card px-4 py-2 shadow-sm">{t({ es, en })}</li>
              ))}
            </ul>
          </div>
        </section>

        <Faq />

        {/* Testimonios: [Testimonio pendiente] — oculto hasta que existan */}

        <section className="relative overflow-hidden bg-deep py-20 text-deep-foreground">
          <NodeMesh dark />
          <div className="relative mx-auto max-w-3xl px-4 text-center">
            <PilotosBadge dark />
            <h2 className="mt-5 text-3xl font-bold sm:text-4xl">{t({ es: "Tu primer mes es un piloto.", en: "Your first month is a pilot." })}</h2>
            <p className="mt-4 text-lg opacity-90">{t({ es: "Te decimos cuánto pierdes y dónde, y decides si seguimos.", en: "We tell you how much you lose and where, and you decide if we continue." })}</p>
            <Button asChild size="lg" variant="secondary" className="mt-8"><a href="#diagnostico">{t({ es: "Haz tu diagnóstico", en: "Get your diagnosis" })}</a></Button>
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppFab />
    </div>
  );
}

function PilotosBadge({ dark = false }: { dark?: boolean }) {
  const t = useT();
  const agotado = PILOTOS.quedan <= 0;
  return (
    <p className={`inline-flex flex-wrap items-center justify-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium ${dark ? "bg-deep-foreground/10 text-deep-foreground" : "bg-secondary/70 text-deep"}`}>
      <span className="flex gap-1" aria-hidden="true">
        {Array.from({ length: PILOTOS.total }, (_, i) => (
          <span key={i} className={`h-2.5 w-2.5 rounded-full ${i < PILOTOS.quedan ? (dark ? "bg-secondary" : "bg-primary") : "bg-current opacity-25"}`} />
        ))}
      </span>
      {agotado
        ? t({ es: `Pilotos de ${PILOTOS.mes.es} completos. Pide tu lugar para el siguiente mes.`, en: `${PILOTOS.mes.en} pilots are full. Ask for a spot next month.` })
        : t({ es: `Pilotos de ${PILOTOS.mes.es}: quedan ${PILOTOS.quedan} de ${PILOTOS.total} lugares`, en: `${PILOTOS.mes.en} pilots: ${PILOTOS.quedan} of ${PILOTOS.total} spots left` })}
    </p>
  );
}

function Hero() {
  const t = useT();
  const money = useMoney();
  return (
    <section className="relative overflow-hidden pt-28 pb-20 sm:pt-36">
      <NodeMesh />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <h1 className="text-4xl font-bold leading-[1.08] sm:text-5xl lg:text-6xl">
            {t({ es: "Directo al punto: cuánto dinero pierde tu negocio ", en: "Straight to the point: how much money your business loses " })}
            <span className="text-primary">{t({ es: "y dónde.", en: "and where." })}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            {t({
              es: "Primero entendemos tus datos y tus procesos, antes de venderte IA. Te decimos cuánto pierdes, quién regresa y qué está fallando en servicio al cliente, en pesos y con cada número trazado a su fuente. Sin cambiar tu sistema.",
              en: "First we understand your data and processes, before selling you AI. We tell you how much you lose, who comes back and what's failing in customer service, in pesos and with every number traced to its source. No system change.",
            })}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><a href="#diagnostico">{t({ es: "Haz tu diagnóstico", en: "Get your diagnosis" })}</a></Button>
            <Button asChild size="lg" variant="outline"><a href="#barra">{t({ es: "Elige qué te duele", en: "Pick what hurts" })}</a></Button>
          </div>
          <div className="mt-6"><PilotosBadge /></div>
        </div>
        <figure className="mx-auto w-full max-w-sm">
          <Ticket
            className="rotate-1"
            header={t({ es: "COMANDA · MESA 4", en: "ORDER · TABLE 4" })}
            step={0.45}
            rows={[
              { kind: "item", label: t({ es: "Merma de más, Sur", en: "Extra waste, South" }), value: money(EJEMPLO.mermaDeMas) },
              { kind: "item", label: t({ es: "Margen bajo, Arrachera", en: "Low margin, Steak" }), value: money(EJEMPLO.margenBajo) },
              { kind: "sep" },
              { kind: "total", label: t({ es: "Recuperable al mes", en: "Recoverable per month" }), value: `≈${money(EJEMPLO.recuperable)}` },
            ]}
          />
          <figcaption className="mt-4 text-center text-xs text-muted-foreground">{t({ es: "Restaurante de ejemplo, 3 sucursales, datos ficticios", en: "Sample restaurant, 3 locations, fictional data" })}</figcaption>
        </figure>
      </div>
    </section>
  );
}

function DosCaminos() {
  const t = useT();
  const caminos: { titulo: Bi; desc: Bi; cta: Bi }[] = [
    {
      titulo: { es: "Restaurantes", en: "Restaurants" },
      desc: {
        es: "Retención de clientes a 30, 60 y 90 días, quién es nuevo vs recurrente, satisfacción real, merma y margen por platillo.",
        en: "Customer retention at 30, 60 and 90 days, new vs returning guests, real satisfaction, waste and margin per dish.",
      },
      cta: { es: "Pedir diagnóstico", en: "Request diagnosis" },
    },
    {
      titulo: { es: "PYMEs", en: "SMBs" },
      desc: {
        es: "Entrada por servicio al cliente. Auditoría de lo que tu IA o chatbot ya contesta, o qué integrar primero si aún no usas IA.",
        en: "Starting with customer service. An audit of what your AI or chatbot already answers, or what to integrate first if you don't use AI yet.",
      },
      cta: { es: "Pedir diagnóstico", en: "Request diagnosis" },
    },
  ];
  return (
    <section id="caminos" className="py-20">
      <div className="mx-auto max-w-6xl px-4">
        <Eyebrow>{t({ es: "Dos caminos", en: "Two paths" })}</Eyebrow>
        <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t({ es: "No es lo mismo un restaurante que una PYME.", en: "A restaurant is not the same as an SMB." })}</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {caminos.map((c, i) => (
            <Reveal key={i} delay={i * 120} className="flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-6 sm:p-8">
              <div>
                <h3 className="font-display text-2xl font-bold">{t(c.titulo)}</h3>
                <p className="mt-3 text-muted-foreground">{t(c.desc)}</p>
              </div>
              <div className="mt-6">
                <Button asChild><a href="#diagnostico">{t(c.cta)}</a></Button>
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
    <section className="py-20">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-bold sm:text-4xl">{t({ es: "¿Cuánto se te puede estar yendo?", en: "How much could be slipping away?" })}</h2>
          <div className="mt-8 grid gap-5">
            <div className="grid gap-1.5"><Label htmlFor="v">{t({ es: "Ventas mensuales por sucursal (MXN)", en: "Monthly sales per location (MXN)" })}</Label>
              <Input id="v" inputMode="numeric" value={ventas.toLocaleString("es-MX")} onChange={(e) => { touch(); setVentas(Number(e.target.value.replace(/\D/g, "")) || 0); }} /></div>
            <div className="grid gap-1.5"><Label htmlFor="s">{t({ es: "Número de sucursales", en: "Number of locations" })}</Label>
              <Input id="s" type="number" min={1} max={500} value={suc} onChange={(e) => { touch(); setSuc(Math.max(1, Number(e.target.value) || 1)); }} /></div>
            <div className="grid gap-3">
              <Label>{t({ es: "¿Qué porcentaje crees que se tira o se pierde?", en: "What share do you think is wasted or lost?" })} <span className="font-bold text-primary">{pct}%</span></Label>
              <Slider value={[pct]} min={1} max={20} step={0.5} onValueChange={([v]) => { touch(); setPct(v ?? 5); }} aria-label={t({ es: "Porcentaje de pérdida", en: "Loss percentage" })} />
            </div>
          </div>
        </div>
        <div className="rounded-2xl bg-secondary/50 p-6 sm:p-8">
          <p className="text-sm text-muted-foreground">{t({ es: "Pérdida estimada al mes", en: "Estimated loss per month" })}</p>
          <p className="font-display text-4xl font-bold"><CountUp value={r.mes} format={money} /></p>
          <p className="mt-4 text-sm text-muted-foreground">{t({ es: "Pérdida estimada al año", en: "Estimated loss per year" })}</p>
          <p className="font-display text-2xl font-semibold"><CountUp value={r.anio} format={money} /></p>
          <div className="mt-6 rounded-xl bg-card p-5">
            <p className="text-sm text-muted-foreground">{t({ es: "Si reduces esa pérdida 26%, podrías recuperar aprox.", en: "If you cut that loss by 26%, you could recover approx." })}</p>
            <p className="font-display text-3xl font-bold text-primary"><CountUp value={r.recupera} format={money} /> <span className="text-base font-medium text-muted-foreground">{t({ es: "al mes", en: "per month" })}</span></p>
          </div>
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
            {t({
              es: "Referencia: en promedio, 114 restaurantes de 12 países redujeron 26% su desperdicio en un año al medirlo (Champions 12.3). Es una estimación; el diagnóstico te da tu número real.",
              en: "Reference: on average, 114 restaurants in 12 countries cut their waste 26% in one year by measuring it (Champions 12.3). This is an estimate; the diagnosis gives you your real number.",
            })}
          </p>
        </div>
      </div>
    </section>
  );
}

function PorQueImporta() {
  const t = useT();
  const pctFmt = (n: number) => `${Math.round(n)}%`;
  return (
    <section className="bg-deep py-20 text-deep-foreground">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-3xl font-bold sm:text-4xl">{t({ es: "Por qué importa", en: "Why it matters" })}</h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          <div className="border-t border-secondary/40 pt-5">
            <p className="font-display text-4xl font-bold text-secondary">{t({ es: "2.4% a 6%", en: "2.4% to 6%" })}</p>
            <p className="mt-3">{t({ es: "Utilidad típica de un restaurante. Cada peso que se tira sale de ahí.", en: "A restaurant's typical profit. Every dollar thrown away comes out of it." })}</p>
            <p className="mt-3 text-xs opacity-70">{t({ es: "Fuente: EY, referencia de EE. UU.", en: "Source: EY, US reference" })}</p>
          </div>
          <div className="border-t border-secondary/40 pt-5">
            <p className="font-display text-4xl font-bold text-secondary">{t({ es: "Hasta ", en: "Up to " })}<CountUp value={40} format={pctFmt} /></p>
            <p className="mt-3">{t({ es: "Alza de algunos insumos en 2026.", en: "Rise in some ingredient costs in 2026 (Mexico)." })}</p>
            <p className="mt-3 text-xs opacity-70">{t({ es: "Fuente: CANIRAC vía Expansión", en: "Source: CANIRAC via Expansión" })}</p>
          </div>
          <div className="border-t border-secondary/40 pt-5">
            <p className="font-display text-4xl font-bold text-secondary">$<CountUp value={7} format={(n) => String(Math.round(n))} />{t({ es: " por cada $1", en: " for every $1" })}</p>
            <p className="mt-3">{t({ es: "Lo que ahorraron restaurantes que midieron su desperdicio.", en: "What restaurants saved by measuring their waste." })}</p>
            <p className="mt-3 text-xs opacity-70">{t({ es: "Fuente: Champions 12.3", en: "Source: Champions 12.3" })}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Analytic illustrations: how Grain "reads" an operation, from raw notes to a decision. */
function ComoLeemos() {
  const t = useT();
  const pasos: { titulo: Bi; texto: Bi; Ilus: () => React.ReactElement }[] = [
    { titulo: { es: "Tus datos, como estén", en: "Your data, as it is" }, texto: { es: "Comandas, libretas, facturas, reseñas y exports del punto de venta.", en: "Order tickets, notebooks, invoices, reviews and POS exports." }, Ilus: IlusDatos },
    { titulo: { es: "Los cruzamos", en: "We connect them" }, texto: { es: "Ventas contra compras contra lo que se tira. Ahí aparece la fuga.", en: "Sales vs purchases vs what's thrown away. That's where the leak shows up." }, Ilus: IlusCruce },
    { titulo: { es: "Te decimos qué hacer", en: "We tell you what to do" }, texto: { es: "Un número en pesos y una acción concreta por sucursal.", en: "A number in money and one concrete action per location." }, Ilus: IlusDecision },
  ];
  return (
    <section className="py-20">
      <div className="mx-auto max-w-6xl px-4">
        <Eyebrow>{t({ es: "Así leemos tu operación", en: "How we read your operation" })}</Eyebrow>
        <h2 className="mt-2 max-w-2xl text-3xl font-bold sm:text-4xl">{t({ es: "De la libreta a la decisión.", en: "From the notebook to the decision." })}</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {pasos.map(({ titulo, texto, Ilus }, i) => (
            <Reveal key={i} delay={i * 140} className="overflow-hidden rounded-2xl border border-border bg-card">
              <div className="aspect-[4/3] max-w-full bg-paper p-5"><Ilus /></div>
              <div className="p-6">
                <p className="font-display text-lg font-semibold">{t(titulo)}</p>
                <p className="mt-1 text-sm text-muted-foreground">{t(texto)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const C = { g: "var(--color-primary)", ink: "var(--color-foreground)", light: "var(--color-secondary)", line: "var(--color-border)", card: "var(--color-card)", muted: "var(--color-muted-foreground)" };

function IlusDatos() {
  return (
    <svg viewBox="0 0 240 180" className="h-full w-full" aria-hidden="true">
      <g transform="rotate(-6 70 90)">
        <rect x="22" y="28" width="96" height="124" rx="4" fill={C.card} stroke={C.line} />
        {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1="32" x2={i % 2 ? 96 : 108} y1={48 + i * 16} y2={48 + i * 16} stroke={C.light} strokeWidth="5" strokeLinecap="round" />)}
      </g>
      <g transform="rotate(5 170 90)">
        <rect x="120" y="22" width="90" height="70" rx="4" fill={C.card} stroke={C.line} />
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={128 + c * 27} y={32 + r * 18} width="22" height="11" rx="2" fill={c === 0 ? C.light : C.line} />))}
      </g>
      <g transform="rotate(-3 170 140)">
        <rect x="128" y="104" width="86" height="52" rx="10" fill={C.card} stroke={C.line} />
        <text x="140" y="126" fontSize="11" fill={C.muted} fontFamily="ui-monospace, monospace">★★★☆☆</text>
        <line x1="140" x2="200" y1="140" y2="140" stroke={C.light} strokeWidth="5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function IlusCruce() {
  const nodes = [[40, 40], [40, 90], [40, 140], [120, 65], [120, 115], [200, 90]] as const;
  const edges = [[0, 3], [1, 3], [1, 4], [2, 4], [3, 5], [4, 5]] as const;
  return (
    <svg viewBox="0 0 240 180" className="h-full w-full" aria-hidden="true">
      {edges.map(([a, b], i) => (
        <line key={i} className="draw-line" style={{ animationDelay: `${i * 0.15}s` }} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke={C.g} strokeWidth="2" />
      ))}
      {nodes.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === 5 ? 11 : 7} fill={i === 5 ? C.ink : C.g} />)}
      {[["Ventas", 40, 22], ["Compras", 40, 72], ["Merma", 40, 162]].map(([l, x, y]) => (
        <text key={l as string} x={(x as number) + 12} y={y as number} fontSize="10" fill={C.muted} fontFamily="ui-monospace, monospace">{l as string}</text>
      ))}
      <text x="176" y="118" fontSize="10" fill={C.ink} fontFamily="ui-monospace, monospace">fuga</text>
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
        return <rect key={i} x={50 + i * 60} y={150 - h} width="34" height={h} rx="3" fill={i === 2 ? C.ink : C.g} style={{ transition: `all .9s cubic-bezier(.2,.7,.2,1) ${i * 0.12}s` }} />;
      })}
      {["Centro", "Norte", "Sur"].map((l, i) => <text key={l} x={67 + i * 60} y="166" fontSize="10" textAnchor="middle" fill={C.muted} fontFamily="ui-monospace, monospace">{l}</text>)}
      <rect x="128" y="10" width="100" height="26" rx="13" fill={C.light} />
      <text x="178" y="27" fontSize="10" textAnchor="middle" fill={C.ink} fontFamily="ui-monospace, monospace">−15% compras</text>
    </svg>
  );
}

function Nosotros() {
  const t = useT();
  const bloques: { Icon: typeof Compass; titulo: Bi; texto: Bi }[] = [
    { Icon: Compass, titulo: { es: "Misión", en: "Mission" }, texto: { es: "Ayudar a restaurantes y negocios a dejar de perder dinero, convirtiendo los datos que ya tienen en decisiones claras, medibles y en pesos.", en: "Help restaurants and businesses stop losing money by turning the data they already have into clear, measurable decisions." } },
    { Icon: Eye, titulo: { es: "Visión", en: "Vision" }, texto: { es: "Que cualquier negocio en Latinoamérica, sin importar su tamaño, sepa exactamente dónde gana y dónde pierde, y que el desperdicio deje de ser un costo invisible.", en: "That any business in Latin America, whatever its size, knows exactly where it wins and where it loses, and that waste stops being an invisible cost." } },
    { Icon: ShieldCheck, titulo: { es: "Valores", en: "Values" }, texto: { es: "Directo al punto · Claridad antes que complejidad · Resultados medibles · Confidencialidad.", en: "Straight to the point · Clarity over complexity · Measurable results · Confidentiality." } },
  ];
  return (
    <section id="nosotros" className="relative overflow-hidden bg-paper py-20">
      <NodeMesh />
      <div className="relative mx-auto max-w-6xl px-4">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-end">
          <div>
            <Eyebrow>{t({ es: "Nosotros", en: "About us" })}</Eyebrow>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t({ es: "Un estudio de datos y estrategia", en: "A data and strategy studio" })}</h2>
          </div>
          <p className="text-lg text-muted-foreground">
            {t({
              es: "Grain es un estudio de consultoría que combina análisis de datos, operación y estrategia de negocio. Cada proyecto lo lleva directamente Emiliano Bermúdez, con apoyo puntual de especialistas solo cuando el caso lo requiere, y atendemos pocos negocios a la vez para estar encima de cada uno.",
              en: "Grain is a consulting studio combining data analysis, operations and business strategy. Every project is led directly by Emiliano Bermúdez, with targeted specialist support only when the case requires it, and we take on few businesses at a time to stay close to each one.",
            })}
          </p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {bloques.map(({ Icon, titulo, texto }, i) => (
            <Reveal key={i} delay={i * 120} className="h-full rounded-2xl border border-border bg-card p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-deep"><Icon className="h-5 w-5" /></span>
              <p className="mt-4 font-display text-lg font-semibold">{t(titulo)}</p>
              <p className="mt-2 text-muted-foreground">{t(texto)}</p>
            </Reveal>
          ))}
        </div>
        <p className="mt-8 flex items-center gap-2 text-sm text-muted-foreground"><Handshake className="h-4 w-4 text-primary" /> {t({ es: "Firmamos confidencialidad con cada cliente. Tus números son tuyos.", en: "We sign an NDA with every client. Your numbers are yours." })}</p>
      </div>
    </section>
  );
}

function Carta({ onPedir }: { onPedir: (ids: DolorId[]) => void }) {
  const t = useT();
  const money = useMoney();
  const desde = (v: number | null, mensual = false) =>
    v == null
      ? t({ es: "A cotizar", en: "Quote" })
      : `${t({ es: "desde", en: "from" })} ${money(v)}${mensual ? t({ es: "/mes", en: "/mo" }) : ""}`;
  const items: { id: string; nombre: Bi; precio: string; desc: Bi; notas: Bi; dolores: DolorId[]; badge?: Bi }[] = [
    { id: "piloto", nombre: { es: "Piloto", en: "Pilot" }, precio: t({ es: `Sin costo · ${PILOTOS.total} lugares`, en: `Free · ${PILOTOS.total} spots` }), desc: { es: "Tu primer mes de diagnóstico, para que veas el valor con tus propios números.", en: "Your first diagnosis month, so you see the value with your own numbers." }, notas: { es: "Precio de los meses siguientes acordado antes de empezar.", en: "Price for the following months agreed before we start." }, dolores: ["merma", "margen"], badge: { es: "Solo este mes", en: "This month only" } },
    { id: "diagnostico", nombre: { es: "Diagnóstico de fuga", en: "Leak diagnosis" }, precio: desde(PRECIOS.diagnostico), desc: { es: "Cuánto pierdes y dónde: merma, margen por platillo, faltantes y sucursales. Con 3 acciones concretas.", en: "How much you lose and where: waste, margin per dish, shortfalls and locations. With 3 concrete actions." }, notas: { es: "Especialidad de la casa. 30 días.", en: "House specialty. 30 days." }, dolores: ["merma", "margen", "faltantes"], badge: { es: "Especialidad de la casa", en: "House specialty" } },
    { id: "seguimiento", nombre: { es: "Seguimiento semanal", en: "Weekly follow-up" }, precio: desde(PRECIOS.seguimiento, true), desc: { es: "Cada semana, por WhatsApp: qué cambió, qué ajustar y cuánto vas recuperando.", en: "Every week, on WhatsApp: what changed, what to adjust and how much you're recovering." }, notas: { es: "Para que la mejora no se quede en papel.", en: "So the improvement doesn't stay on paper." }, dolores: ["merma", "sucursal"] },
    { id: "voz", nombre: { es: "Voz del cliente", en: "Customer voice" }, precio: desde(PRECIOS.voz, true), desc: { es: "Ordenamos reseñas y quejas por sucursal y te decimos cuáles te cuestan dinero.", en: "We sort reviews and complaints by location and tell you which ones cost you money." }, notas: { es: "Lo que tus clientes no te dicen en la cara.", en: "What your customers won't tell you to your face." }, dolores: ["clientes"] },
    { id: "auditoria-ia", nombre: { es: "Auditoría de IA", en: "AI Audit" }, precio: t({ es: "A cotizar", en: "Quote" }), desc: { es: "Revisamos lo que tu chatbot o IA ya está contestando, con tus conversaciones reales, y te decimos dónde se equivoca, qué regla le falta y qué te cuesta.", en: "We review what your chatbot or AI is already answering, using your real conversations, and tell you where it gets things wrong, what rule is missing and what it costs you." }, notas: { es: "1 semana. Reglas claras: la persona decide.", en: "1 week. Clear rules: people decide." }, dolores: ["clientes", "datos"] },
    { id: "growth-partner", nombre: { es: "Growth Partner", en: "Growth Partner" }, precio: t({ es: "A cotizar", en: "Quote" }), desc: { es: "Seguimiento mensual con una métrica base medida cada semana y un porcentaje de la mejora medida.", en: "Monthly partnership with one baseline metric measured every week and a share of the measured improvement." }, notas: { es: "Mensual. Solo si primero entendimos tus datos.", en: "Monthly. Only after we understand your data." }, dolores: ["merma", "margen"] },
    { id: "medida", nombre: { es: "Proyecto a la medida", en: "Custom project" }, precio: t({ es: "Cotización", en: "Quote" }), desc: { es: "Para otros giros o datos no estructurados: PDFs, facturas, chats.", en: "For other industries or unstructured data: PDFs, invoices, chats." }, notas: { es: "Cuerpo completo, se prepara según tu caso.", en: "Full-bodied, prepared for your case." }, dolores: ["datos"] },
  ];
  return (
    <section id="carta" className="bg-paper py-20">
      <div className="mx-auto max-w-3xl px-4">
        <div className="rounded-sm border-4 border-double border-deep/40 bg-card px-6 py-10 sm:px-12">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.35em] text-primary">{t({ es: "Grain · Barra de datos", en: "Grain · Data bar" })}</p>
          <h2 className="mt-2 text-center text-4xl font-bold">{t({ es: "La carta", en: "The menu" })}</h2>
          <ul className="mt-10 grid gap-8">
            {items.map((it) => (
              <li key={it.id}>
                <div className="flex items-baseline">
                  <span className="font-display text-xl font-semibold">{t(it.nombre)}</span>
                  <span className="dotted-leader" />
                  <span className="text-right font-mono text-sm">{it.precio}</span>
                </div>
                {it.badge && <span className="mt-1 inline-block rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">{t(it.badge)}</span>}
                <p className="mt-2 text-muted-foreground">{t(it.desc)}</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm italic"><span className="font-semibold not-italic">{t({ es: "Notas", en: "Notes" })}:</span> {t(it.notas)}</p>
                  <Button size="sm" variant="outline" onClick={() => { track("pedido_carta", { servicio: it.id }); onPedir(it.dolores); }}>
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
    { es: "Libreta", en: "Notebook" }, { es: "Excel", en: "Spreadsheets" }, { es: "Caja registradora", en: "Cash register" },
    { es: "Punto de venta", en: "Point of sale" }, { es: "ERP", en: "ERP" }, { es: "Reseñas", en: "Reviews" },
    { es: "Facturas", en: "Invoices" }, { es: "Chats", en: "Chats" }, { es: "Apps de delivery", en: "Delivery apps" },
  ];
  const row = items.map((x) => t(x));
  return (
    <section className="overflow-hidden bg-secondary/50 py-20">
      <div className="mx-auto max-w-6xl px-4 text-center">
        <h2 className="text-3xl font-bold sm:text-4xl">{t({ es: "Trabajamos con lo que ya tienes", en: "We work with what you already have" })}</h2>
        <p className="mt-3 text-lg text-muted-foreground">{t({ es: "No tienes que cambiar de sistema.", en: "You don't have to change your system." })}</p>
      </div>
      <div className="marquee mt-10" aria-label={row.join(", ")}>
        <ul className="marquee-track" aria-hidden="true">
          {[...row, ...row].map((x, i) => (
            <li key={i} className="shrink-0 rounded-full border border-primary/30 bg-card px-5 py-2 font-medium">{x}</li>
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
    <section className="py-20">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-3xl font-bold sm:text-4xl">{t({ es: "Así se ve lo que recibes", en: "This is what you get" })}</h2>
        <p className="mt-2 text-muted-foreground">{t({ es: "Dos ejemplos con datos ficticios: un restaurante con 3 sucursales y el servicio al cliente de una PYME.", en: "Two examples with fictional data: a 3-location restaurant and an SMB's customer service." })}</p>
        <div ref={ref} className="relative mt-8 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
          <span className="absolute right-4 top-4 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-deep">{t({ es: "Datos de ejemplo", en: "Sample data" })}</span>
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-primary">{t({ es: "Ejemplo 1 · Restaurante (3 sucursales)", en: "Example 1 · Restaurant (3 locations)" })}</p>
          <div className="grid gap-4 pt-6 sm:grid-cols-3 sm:pt-0">
            <div className="rounded-xl bg-muted p-4"><p className="text-xs text-muted-foreground">{t({ es: "Merma de más en Sur", en: "Extra waste in South" })}</p><p className="mt-1 font-display text-xl font-bold"><CountUp value={EJEMPLO.mermaDeMas} format={money} />{t({ es: "/mes", en: "/mo" })}</p></div>
            <div className="rounded-xl bg-muted p-4"><p className="text-xs text-muted-foreground">{t({ es: "Platillo con margen bajo", en: "Low-margin dish" })}</p><p className="mt-1 font-display text-xl font-bold">{t({ es: EJEMPLO.platillo.nombre, en: "Steak" })} · {EJEMPLO.platillo.margen}% <span className="text-sm font-medium text-muted-foreground">vs {EJEMPLO.platillo.menu}%</span></p></div>
            <div className="rounded-xl bg-muted p-4"><p className="text-xs text-muted-foreground">{t({ es: "Recuperable al mes", en: "Recoverable per month" })}</p><p className="mt-1 font-display text-xl font-bold text-primary">≈<CountUp value={EJEMPLO.recuperable} format={money} /></p></div>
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
                    <div className={`h-6 rounded ${alto ? "bg-foreground" : "bg-primary"}`}
                      style={{ width: seen ? `${(s.merma / max) * 100}%` : "0%", transition: `width 1s cubic-bezier(.2,.7,.2,1) ${i * 0.15}s` }} />
                  </div>
                  <span className="w-20 shrink-0 text-right font-mono">{money(s.merma)}</span>
                </div>
              );
            })}
          </div>
          <p className="mt-6 rounded-lg bg-secondary/50 p-3 text-sm">
            <span className="font-semibold">{t({ es: "Acción sugerida:", en: "Suggested action:" })}</span>{" "}
            {t({ es: "En Sur, ajustar la compra de carne y aguacate a la venta real por día; tira casi el doble que las otras dos sucursales.", en: "In South, match meat and avocado purchases to actual daily sales; it wastes almost twice as much as the other two locations." })}
          </p>
        </div>

        <div ref={refPyme} className="relative mt-8 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
          <span className="absolute right-4 top-4 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-deep">{t({ es: "Datos de ejemplo", en: "Sample data" })}</span>
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-primary">{t({ es: "Ejemplo 2 · PYME (Servicio al cliente)", en: "Example 2 · SMB (Customer service)" })}</p>
          <div className="grid gap-4 pt-6 sm:grid-cols-3 sm:pt-0">
            <div className="rounded-xl bg-muted p-4"><p className="text-xs text-muted-foreground">{t({ es: "Conversaciones revisadas", en: "Conversations reviewed" })}</p><p className="mt-1 font-display text-xl font-bold">{EJEMPLO_PYME.conversaciones.toLocaleString("es-MX")}</p></div>
            <div className="rounded-xl bg-muted p-4"><p className="text-xs text-muted-foreground">{t({ es: "Respuestas que fallan", en: "Replies that fail" })}</p><p className="mt-1 font-display text-xl font-bold">{EJEMPLO_PYME.respuestasFallan} <span className="text-sm font-medium text-muted-foreground">(12%)</span></p></div>
            <div className="rounded-xl bg-muted p-4"><p className="text-xs text-muted-foreground">{t({ es: "Costo estimado al mes", en: "Estimated monthly cost" })}</p><p className="mt-1 font-display text-xl font-bold text-primary">≈<CountUp value={EJEMPLO_PYME.costoMensual} format={money} /></p></div>
          </div>
          <p className="mt-8 text-sm font-semibold">{t({ es: "Dónde se equivoca el chatbot (casos al mes, datos ficticios)", en: "Where the chatbot goes wrong (monthly cases, fictional data)" })}</p>
          <div className="mt-3 grid gap-3">
            {EJEMPLO_PYME.fallas.map((f, i) => (
              <div key={i} className="grid gap-1 text-sm sm:grid-cols-[minmax(0,1.2fr)_1fr_64px] sm:items-center sm:gap-3">
                <span>{t(f.motivo)}</span>
                <div className="h-5 rounded bg-muted">
                  <div className={`h-5 rounded ${i === 0 ? "bg-foreground" : "bg-primary"}`}
                    style={{ width: seenPyme ? `${(f.casos / maxFallas) * 100}%` : "0%", transition: `width 1s cubic-bezier(.2,.7,.2,1) ${i * 0.15}s` }} />
                </div>
                <span className="font-mono sm:text-right">{f.casos} {t({ es: "casos", en: "cases" })}</span>
              </div>
            ))}
          </div>
          <p className="mt-6 rounded-lg bg-secondary/50 p-3 text-sm">
            <span className="font-semibold">{t({ es: "Acción sugerida:", en: "Suggested action:" })}</span>{" "}
            {t({ es: "Agregar una regla explícita de precios y tiempos de entrega vigentes, y pasar a una persona cualquier queja de reembolso antes de contestar.", en: "Add an explicit rule for current prices and delivery times, and hand any refund complaint to a person before replying." })}
          </p>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const t = useT();
  const qs: [Bi, Bi][] = [
    [{ es: "¿Tengo que cambiar mi sistema?", en: "Do I have to change my system?" }, { es: "No. Trabajamos con lo que ya usas: libreta, Excel, caja, punto de venta o ERP.", en: "No. We work with what you already use: notebook, spreadsheets, register, POS or ERP." }],
    [{ es: "¿Qué datos necesitan?", en: "What data do you need?" }, { es: "Para empezar: ventas, compras y lo que se tira o se pierde. Si tienes reseñas o quejas, también ayudan.", en: "To start: sales, purchases and what gets wasted or lost. Reviews and complaints help too." }],
    [{ es: "¿Quién ve mis datos?", en: "Who sees my data?" }, { es: "Solo el equipo de Grain que trabaja tu caso, con acuerdo de confidencialidad. No los compartimos ni los vendemos. Consulta nuestro aviso de privacidad.", en: "Only the Grain team working on your case, under an NDA. We never share or sell them. See our privacy notice." }],
    [{ es: "¿Funciona si llevo todo en libreta?", en: "Does it work if I track everything in a notebook?" }, { es: "Sí. Te damos un formato sencillo para fotografiar o capturar lo esencial.", en: "Yes. We give you a simple format to photograph or capture the essentials." }],
    [{ es: "¿Cuánto cuesta?", en: "How much does it cost?" }, { es: "El primer mes es un piloto sin costo (lugares limitados). Los precios de cada servicio están en la carta y el de los meses siguientes se acuerda antes de empezar.", en: "The first month is a free pilot (limited spots). Each service's price is on the menu, and the price for the following months is agreed before we start." }],
    [{ es: "¿Y si no encuentran nada?", en: "What if you find nothing?" }, { es: "Te lo decimos con claridad y con los números que lo respaldan. También es información valiosa para tu negocio.", en: "We'll tell you plainly, with the numbers to back it up. That's valuable information too." }],
  ];
  return (
    <section className="py-20">
      <div className="mx-auto max-w-3xl px-4">
        <h2 className="text-3xl font-bold sm:text-4xl">{t({ es: "Preguntas frecuentes", en: "Frequently asked questions" })}</h2>
        <Accordion type="single" collapsible className="mt-8">
          {qs.map(([q, a], i) => (
            <AccordionItem key={i} value={`q${i}`}><AccordionTrigger className="text-left text-base">{t(q)}</AccordionTrigger><AccordionContent className="text-muted-foreground">{t(a)}</AccordionContent></AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
