import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { NodeMesh } from "@/components/grain/NodeMesh";
import { Nav, Footer, WhatsAppFab } from "@/components/grain/SiteChrome";
import { Diagnostico } from "@/components/grain/Diagnostico";
import { DOLORES, type DolorId } from "@/lib/grain-data";
import { Check } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Grain Consulting · Cuánto dinero pierde tu negocio y dónde" },
      { name: "description", content: "Medimos merma, porciones, margen por platillo, faltantes y lo que dicen tus clientes, y te decimos qué hacer, en pesos. Especialistas en restaurantes y franquicias." },
      { property: "og:title", content: "Grain Consulting · Directo al punto" },
      { property: "og:description", content: "Cuánto dinero pierde tu negocio y dónde. Pide tu diagnóstico." },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "es_MX" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const mxn = (n: number) => n.toLocaleString("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });

function Index() {
  const [elegidos, setElegidos] = useState<DolorId[]>([]);
  const [pulse, setPulse] = useState(0);
  const [preset, setPreset] = useState<DolorId[]>([]);

  const toggle = (id: DolorId) => {
    setElegidos((e) => (e.includes(id) ? e.filter((x) => x !== id) : [...e, id]));
    setPulse((p) => p + 1);
  };
  const pedir = () => {
    setPreset([...elegidos]);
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
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">La barra</p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">¿Qué te duele hoy?</h2>
            <p className="mt-2 max-w-xl text-muted-foreground">Elige uno o varios. Te preparamos tu pedido.</p>
            <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
              <div className="grid gap-3 sm:grid-cols-2">
                {DOLORES.map((d) => {
                  const on = elegidos.includes(d.id);
                  return (
                    <button key={d.id} onClick={() => toggle(d.id)} aria-pressed={on}
                      className={`group rounded-xl border-2 p-5 text-left transition-all ${on ? "border-primary bg-card shadow-md" : "border-border bg-card/80 hover:border-primary/60"}`}>
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-display text-lg font-semibold">{d.titulo}</span>
                        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${on ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>{on && <Check className="h-3.5 w-3.5" />}</span>
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground">Fuga: {d.fuga}</p>
                    </button>
                  );
                })}
              </div>
              <aside className="h-fit rounded-xl border border-dashed border-primary/50 bg-card p-6 lg:sticky lg:top-24" aria-live="polite">
                <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Tu pedido</p>
                {elegidos.length === 0 ? (
                  <p className="mt-4 text-sm text-muted-foreground">Aún no eliges nada. Toca una tarjeta.</p>
                ) : (
                  <ul className="mt-4 grid gap-4">
                    {elegidos.map((id) => {
                      const d = DOLORES.find((x) => x.id === id)!;
                      return (
                        <li key={id} className="border-b border-dashed border-border pb-4 text-sm last:border-0">
                          <p className="font-semibold">{d.fuga}</p>
                          <p className="mt-1"><span className="text-muted-foreground">Cómo la medimos:</span> {d.solucion}</p>
                          <p className="mt-1"><span className="text-muted-foreground">Qué recibes:</span> {d.recibes}</p>
                          <p className="mt-1"><span className="text-muted-foreground">Tiempo:</span> {d.tiempo}</p>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <Button className="mt-5 w-full" size="lg" disabled={!elegidos.length} onClick={pedir}>Pedir mi diagnóstico</Button>
              </aside>
            </div>
          </div>
        </section>

        <Calculadora />

        {/* Por qué importa */}
        <section className="bg-deep py-20 text-deep-foreground">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-3xl font-bold sm:text-4xl">Por qué importa</h2>
            <div className="mt-10 grid gap-8 sm:grid-cols-3">
              {[
                ["2.4% a 6%", "Utilidad típica de un restaurante. Cada peso que se tira sale de ahí.", "EY, referencia de EE. UU."],
                ["Hasta 40%", "Alza de algunos insumos en 2026.", "CANIRAC vía Expansión"],
                ["$7 por cada $1", "Lo que ahorraron restaurantes que midieron su desperdicio.", "Champions 12.3"],
              ].map(([n, t, f]) => (
                <div key={n} className="border-t border-secondary/40 pt-5">
                  <p className="font-display text-4xl font-bold text-secondary">{n}</p>
                  <p className="mt-3">{t}</p>
                  <p className="mt-3 text-xs opacity-70">Fuente: {f}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Cómo trabajamos */}
        <section id="como" className="py-20">
          <div className="mx-auto max-w-6xl px-4">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">En preparación</p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Cómo trabajamos</h2>
            <ol className="mt-10 grid gap-6 sm:grid-cols-3">
              {[
                ["Semanas 1-2", "Nos compartes ventas, compras y merma."],
                ["Semanas 3-4", "Te decimos cuánto pierdes y dónde, con 3 acciones."],
                ["Cada semana", "Reporte por WhatsApp con qué ajustar."],
              ].map(([t, d], i) => (
                <li key={t} className="rounded-xl border border-border bg-card p-6">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary font-display font-bold text-deep">{i + 1}</span>
                  <p className="mt-4 font-display text-lg font-semibold">{t}</p>
                  <p className="mt-1 text-muted-foreground">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <Carta />

        {/* Trabajamos con lo que ya tienes */}
        <section className="bg-secondary/50 py-20">
          <div className="mx-auto max-w-6xl px-4 text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">Trabajamos con lo que ya tienes</h2>
            <p className="mt-3 text-lg text-muted-foreground">No tienes que cambiar de sistema.</p>
            <ul className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-3">
              {["Libreta", "Excel", "Caja registradora", "Punto de venta", "ERP", "Reseñas", "Facturas", "Chats"].map((t) => (
                <li key={t} className="rounded-full border border-primary/30 bg-card px-5 py-2 font-medium">{t}</li>
              ))}
            </ul>
          </div>
        </section>

        <Demo />

        {/* Diagnóstico */}
        <section id="diagnostico" className="relative overflow-hidden py-20">
          <div className="relative mx-auto max-w-3xl px-4">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">Diagnóstico</p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Pide tu diagnóstico</h2>
            <p className="mt-2 text-muted-foreground">Dos minutos. Te decimos por dónde empezar al instante.</p>
            <div className="mt-8"><Diagnostico preset={preset} /></div>
          </div>
        </section>

        {/* Otros sectores */}
        <section className="border-y border-border bg-paper py-16">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-2xl font-bold sm:text-3xl">La especialidad es restaurantes. La carta tiene más.</h2>
            <ul className="mt-6 flex flex-wrap gap-3">
              {["Retail", "Distribución", "Hoteles", "Servicios", "E-commerce"].map((t) => <li key={t} className="rounded-md bg-card px-4 py-2 shadow-sm">{t}</li>)}
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-20">
          <div className="mx-auto max-w-3xl px-4">
            <h2 className="text-3xl font-bold sm:text-4xl">Preguntas frecuentes</h2>
            <Accordion type="single" collapsible className="mt-8">
              {[
                ["¿Tengo que cambiar mi sistema?", "No. Trabajamos con lo que ya usas: libreta, Excel, caja, punto de venta o ERP."],
                ["¿Qué datos necesitan?", "Para empezar: ventas, compras y lo que se tira o se pierde. Si tienes reseñas o quejas, también ayudan."],
                ["¿Quién ve mis datos?", "Solo el equipo de Grain que trabaja tu caso. No los compartimos ni los vendemos. Consulta nuestro aviso de privacidad."],
                ["¿Funciona si llevo todo en libreta?", "Sí. Te damos un formato sencillo para fotografiar o capturar lo esencial."],
                ["¿Cuánto cuesta?", "El primer mes es un piloto y el precio siguiente se acuerda antes de empezar."],
                ["¿Y si no encuentran nada?", "Te lo decimos con claridad y con los números que lo respaldan. También es información valiosa para tu negocio."],
              ].map(([q, a]) => (
                <AccordionItem key={q} value={q ?? ""}><AccordionTrigger className="text-left text-base">{q}</AccordionTrigger><AccordionContent className="text-muted-foreground">{a}</AccordionContent></AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* Testimonios: [Testimonio pendiente] — oculto hasta que existan */}

        <section className="relative overflow-hidden bg-deep py-20 text-deep-foreground">
          <NodeMesh dark />
          <div className="relative mx-auto max-w-3xl px-4 text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">Tu primer mes es un piloto.</h2>
            <p className="mt-4 text-lg opacity-90">Te decimos cuánto pierdes y dónde, y decides si seguimos.</p>
            <Button asChild size="lg" variant="secondary" className="mt-8"><a href="#diagnostico">Haz tu diagnóstico</a></Button>
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppFab />
    </div>
  );
}

function Hero() {
  const lines = [["Merma de más, 1 sucursal", "$44,000"], ["Margen bajo, 1 platillo", "$83,000"]];
  return (
    <section className="relative overflow-hidden pt-28 pb-20 sm:pt-36">
      <NodeMesh />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <h1 className="text-4xl font-bold leading-[1.08] sm:text-5xl lg:text-6xl">Directo al punto: cuánto dinero pierde tu negocio <span className="text-primary">y dónde.</span></h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">Medimos lo que nadie mide en tu operación —merma, porciones, margen por platillo, faltantes y lo que dicen tus clientes— y te decimos qué hacer, en pesos. Sin cambiar tu sistema.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><a href="#diagnostico">Haz tu diagnóstico</a></Button>
            <Button asChild size="lg" variant="outline"><a href="#barra">Pide en la barra</a></Button>
          </div>
        </div>
        <figure className="mx-auto w-full max-w-sm">
          <div className="rotate-1 rounded-md bg-card p-6 font-mono text-sm shadow-xl ring-1 ring-border">
            <p className="ticket-line text-center text-xs tracking-widest text-muted-foreground">COMANDA · MESA 4</p>
            <p className="ticket-line my-3 border-t border-dashed border-border" style={{ animationDelay: ".2s" }} />
            {lines.map(([l, v], i) => (
              <p key={l} className="ticket-line flex py-1.5" style={{ animationDelay: `${0.5 + i * 0.5}s` }}>
                <span>{l}</span><span className="dotted-leader" /><span>{v}</span>
              </p>
            ))}
            <p className="ticket-line my-3 border-t border-dashed border-border" style={{ animationDelay: "1.6s" }} />
            <p className="ticket-line flex font-bold text-primary" style={{ animationDelay: "1.9s" }}>
              <span>Recuperable al mes</span><span className="dotted-leader" /><span>≈$128,000</span>
            </p>
          </div>
          <figcaption className="mt-4 text-center text-xs text-muted-foreground">Restaurante de ejemplo, datos ficticios</figcaption>
        </figure>
      </div>
    </section>
  );
}

function Calculadora() {
  const [ventas, setVentas] = useState(800000);
  const [suc, setSuc] = useState(1);
  const [pct, setPct] = useState(5);
  const r = useMemo(() => {
    const mes = ventas * suc * (pct / 100);
    return { mes, anio: mes * 12, recupera: mes * 0.26 };
  }, [ventas, suc, pct]);
  return (
    <section className="py-20">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-bold sm:text-4xl">¿Cuánto se te puede estar yendo?</h2>
          <div className="mt-8 grid gap-5">
            <div className="grid gap-1.5"><Label htmlFor="v">Ventas mensuales por sucursal (MXN)</Label>
              <Input id="v" inputMode="numeric" value={ventas.toLocaleString("es-MX")} onChange={(e) => setVentas(Number(e.target.value.replace(/\D/g, "")) || 0)} /></div>
            <div className="grid gap-1.5"><Label htmlFor="s">Número de sucursales</Label>
              <Input id="s" type="number" min={1} max={500} value={suc} onChange={(e) => setSuc(Math.max(1, Number(e.target.value) || 1))} /></div>
            <div className="grid gap-3">
              <Label>¿Qué porcentaje crees que se tira o se pierde? <span className="font-bold text-primary">{pct}%</span></Label>
              <Slider value={[pct]} min={1} max={20} step={0.5} onValueChange={([v]) => setPct(v ?? 5)} aria-label="Porcentaje de pérdida" />
            </div>
          </div>
        </div>
        <div className="rounded-2xl bg-secondary/50 p-6 sm:p-8">
          <p className="text-sm text-muted-foreground">Pérdida estimada al mes</p>
          <p className="font-display text-4xl font-bold">{mxn(r.mes)}</p>
          <p className="mt-4 text-sm text-muted-foreground">Pérdida estimada al año</p>
          <p className="font-display text-2xl font-semibold">{mxn(r.anio)}</p>
          <div className="mt-6 rounded-xl bg-card p-5">
            <p className="text-sm text-muted-foreground">Si reduces esa pérdida 26%, podrías recuperar aprox.</p>
            <p className="font-display text-3xl font-bold text-primary">{mxn(r.recupera)} <span className="text-base font-medium text-muted-foreground">al mes</span></p>
          </div>
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">Referencia: en promedio, 114 restaurantes de 12 países redujeron 26% su desperdicio en un año al medirlo (Champions 12.3). Es una estimación; el diagnóstico te da tu número real.</p>
        </div>
      </div>
    </section>
  );
}

function Carta() {
  const items = [
    ["Diagnóstico de fuga", "30 días", "Cuánto pierdes y dónde: merma, margen por platillo, faltantes y sucursales. Con 3 acciones concretas.", "Especialidad de la casa. Ideal para empezar."],
    ["Seguimiento semanal", "Mensual", "Cada semana, por WhatsApp: qué cambió, qué ajustar y cuánto vas recuperando.", "Para que la mejora no se quede en papel."],
    ["Voz del cliente", "Mensual", "Ordenamos reseñas y quejas por sucursal y te decimos cuáles te cuestan dinero.", "Notas de lo que tus clientes no te dicen en la cara."],
    ["Proyecto a la medida", "Por proyecto", "Para otros giros o datos no estructurados: PDFs, facturas, chats.", "Cuerpo completo, se prepara según tu caso."],
  ];
  return (
    <section id="carta" className="bg-paper py-20">
      <div className="mx-auto max-w-3xl px-4">
        <div className="rounded-sm border-4 border-double border-deep/40 bg-card px-6 py-10 sm:px-12">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.35em] text-primary">Grain · Barra de datos</p>
          <h2 className="mt-2 text-center text-4xl font-bold">La carta</h2>
          <ul className="mt-10 grid gap-8">
            {items.map(([n, t, d, notas], i) => (
              <li key={n}>
                <div className="flex items-baseline">
                  <span className="font-display text-xl font-semibold">{n}</span>
                  <span className="dotted-leader" />
                  <span className="font-mono text-sm">{t}</span>
                </div>
                {i === 0 && <span className="mt-1 inline-block rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">Especialidad de la casa</span>}
                <p className="mt-2 text-muted-foreground">{d}</p>
                <p className="mt-1 text-sm italic"><span className="font-semibold not-italic">Notas:</span> {notas}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Demo() {
  const suc = [["Centro", 72], ["Norte", 48], ["Sur", 91], ["Plaza", 60]];
  return (
    <section className="py-20">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-3xl font-bold sm:text-4xl">Así se ve lo que recibes</h2>
        <div className="relative mt-8 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
          <span className="absolute right-4 top-4 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-deep">Datos de ejemplo</span>
          <div className="grid gap-4 sm:grid-cols-3">
            {[["Merma del mes", "$61,200"], ["Platillo con menor margen", "Enchiladas suizas · 18%"], ["Faltante en caja", "$9,800"]].map(([l, v]) => (
              <div key={l} className="rounded-xl bg-muted p-4"><p className="text-xs text-muted-foreground">{l}</p><p className="mt-1 font-display text-xl font-bold">{v}</p></div>
            ))}
          </div>
          <p className="mt-8 text-sm font-semibold">Merma por sucursal (miles de pesos)</p>
          <div className="mt-3 grid gap-3">
            {suc.map(([n, v]) => (
              <div key={n} className="flex items-center gap-3 text-sm">
                <span className="w-14">{n}</span>
                <div className="h-6 flex-1 rounded bg-muted"><div className="h-6 rounded bg-primary" style={{ width: `${v}%` }} /></div>
                <span className="w-10 text-right font-mono">{v}</span>
              </div>
            ))}
          </div>
          <p className="mt-6 rounded-lg bg-secondary/50 p-3 text-sm"><span className="font-semibold">Acción sugerida:</span> En Sur, preparar 15% menos arroz entre semana.</p>
        </div>
      </div>
    </section>
  );
}
