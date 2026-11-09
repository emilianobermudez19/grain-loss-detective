import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { NodeMesh } from "@/components/grain/NodeMesh";
import { Nav, Footer, WhatsAppFab } from "@/components/grain/SiteChrome";
import { Ticket, type TicketRow } from "@/components/grain/Ticket";
import { Reveal } from "@/components/grain/Motion";
import { DatosProtegidos } from "@/components/grain/DatosProtegidos";
import { SECTORES, SITE_URL, waLink } from "@/lib/grain-data";
import { useMoney, useT } from "@/lib/i18n";
import { track } from "@/lib/analytics";

export const Route = createFileRoute("/sectores/$giro")({
  loader: ({ params }) => {
    const sector = SECTORES.find((s) => s.slug === params.giro);
    if (!sector) throw notFound();
    return sector;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.nombre.es} · Grain Consulting` },
          { name: "description", content: loaderData.intro.es },
          { property: "og:title", content: `${loaderData.titulo.es} · Grain Consulting` },
          { property: "og:description", content: loaderData.intro.es },
          { property: "og:type", content: "website" },
          { property: "og:image", content: `${SITE_URL}/og-image.png` },
          { name: "twitter:card", content: "summary_large_image" },
        ]
      : [],
  }),
  component: SectorPage,
});

function SectorPage() {
  const s = Route.useLoaderData();
  const t = useT();
  const money = useMoney();
  const rows: TicketRow[] = [
    ...s.ticket.map((r): TicketRow => ({ kind: "item", label: t(r.label), value: r.monto !== undefined ? money(r.monto) : r.texto ? t(r.texto) : "" })),
    { kind: "sep" },
    { kind: "total", label: t(s.total.label), value: `≈${money(s.total.monto)}` },
  ];
  const otros = SECTORES.filter((x) => x.slug !== s.slug);

  return (
    <div className="min-h-screen">
      <Nav />
      <main>
        <section className="relative overflow-hidden pt-28 pb-16 sm:pt-36">
          <NodeMesh />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">{t(s.nombre)}</p>
              <h1 className="mt-3 text-4xl font-bold leading-[1.08] sm:text-5xl">{t(s.titulo)}</h1>
              <p className="mt-6 max-w-xl text-lg text-muted-foreground">{t(s.intro)}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg"><a href="/#diagnostico" onClick={() => track("inicio_diagnostico", { lugar: `sector_${s.slug}` })}>{t({ es: "Pide tu diagnóstico", en: "Order your diagnosis" })}</a></Button>
                <Button asChild size="lg" variant="outline">
                  <a href={waLink(t({ es: `Hola, tengo un negocio de ${s.nombre.es.toLowerCase()} y quiero mi diagnóstico de Grain`, en: `Hi, I run a ${s.nombre.en.toLowerCase()} business and I'd like my Grain diagnosis` }))} target="_blank" rel="noreferrer" onClick={() => track("clic_whatsapp", { lugar: `sector_${s.slug}` })}>WhatsApp</a>
                </Button>
              </div>
            </div>
            <figure className="mx-auto w-full max-w-sm">
              <Ticket className="rotate-1" header={t({ es: `COMANDA · ${s.nombre.es.toUpperCase()}`, en: `ORDER · ${s.nombre.en.toUpperCase()}` })} step={0.4} rows={rows} />
              <figcaption className="mt-4 text-center text-xs text-muted-foreground">{t({ es: "Negocio de ejemplo, datos ficticios", en: "Sample business, fictional data" })}</figcaption>
            </figure>
          </div>
        </section>

        <section className="bg-paper py-20">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-3xl font-bold sm:text-4xl">{t({ es: "Dónde se va el dinero", en: "Where the money goes" })}</h2>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2">
              {s.dolores.map((d, i) => (
                <li key={d.fuga.es}>
                  <Reveal delay={i * 100} className="h-full rounded-xl border border-border bg-card p-6">
                    <p className="font-display text-lg font-semibold">{t(d.fuga)}</p>
                    <p className="mt-2 text-muted-foreground">{t(d.problema)}</p>
                    <p className="mt-4 text-sm"><span className="font-semibold text-primary">{t({ es: "Qué recibes: ", en: "What you get: " })}</span>{t(d.recibes)}</p>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="py-20">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-2">
            <div>
              <h2 className="text-3xl font-bold sm:text-4xl">{t({ es: "Con lo que ya tienes", en: "With what you already have" })}</h2>
              <p className="mt-3 text-muted-foreground">{t({ es: "No cambias de sistema. Nos compartes reportes que ya generas y nosotros hacemos el cruce.", en: "You don't change systems. You share reports you already produce and we do the cross-checking." })}</p>
            </div>
            <ul className="grid gap-3">
              {s.datos.map((d) => (
                <li key={d.es} className="flex items-start gap-3 rounded-lg bg-card p-4 ring-1 ring-border">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                  <span>{t(d)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <DatosProtegidos />

        <section className="relative overflow-hidden bg-deep py-20 text-deep-foreground">
          <NodeMesh dark />
          <div className="relative mx-auto max-w-3xl px-4 text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">{t({ es: "Tu primer mes es un piloto.", en: "Your first month is a pilot." })}</h2>
            <p className="mt-4 text-lg opacity-90">{t({ es: "Te decimos cuánto pierdes y dónde, y decides si seguimos.", en: "We tell you how much you lose and where, and you decide if we continue." })}</p>
            <Button asChild size="lg" variant="secondary" className="mt-8"><a href="/#diagnostico">{t({ es: "Haz tu diagnóstico", en: "Get your diagnosis" })}</a></Button>
            <p className="mt-10 text-sm opacity-80">{t({ es: "Otros sectores:", en: "Other sectors:" })}{" "}
              {otros.map((o, i) => (
                <span key={o.slug}>
                  <Link to="/sectores/$giro" params={{ giro: o.slug }} className="underline underline-offset-4">{t(o.nombre)}</Link>
                  {i < otros.length - 1 ? " · " : ""}
                </span>
              ))}
              {" · "}<Link to="/" className="underline underline-offset-4">{t({ es: "Restaurantes", en: "Restaurants" })}</Link>
            </p>
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppFab />
    </div>
  );
}
