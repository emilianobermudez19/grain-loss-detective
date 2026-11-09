import { Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { Logo } from "./Logo";
import { CONTACT, SECTORES, waLink } from "@/lib/grain-data";
import { useLang, useT } from "@/lib/i18n";
import { track } from "@/lib/analytics";

const waMsg = { es: "Hola, quiero mi diagnóstico de Grain", en: "Hi, I'd like my Grain diagnosis" };

export function LangToggle({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang();
  return (
    <div role="group" aria-label="Idioma / Language" className={`flex rounded-full border border-border bg-card p-0.5 text-xs font-semibold ${className}`}>
      {(["es", "en"] as const).map((l) => (
        <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l}
          className={`rounded-full px-2.5 py-1 transition-colors ${lang === l ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function Nav() {
  const t = useT();
  const items: [string, string][] = [
    ["#barra", t({ es: "La barra", en: "The bar" })],
    ["#como", t({ es: "Cómo trabajamos", en: "How we work" })],
    ["#nosotros", t({ es: "Nosotros", en: "About" })],
    ["#carta", t({ es: "La carta", en: "The menu" })],
  ];
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4" aria-label="Principal">
        <Link to="/" aria-label="Inicio"><Logo /></Link>
        <ul className="hidden gap-6 text-sm font-medium lg:flex">
          {items.map(([h, label]) => <li key={h}><a href={`/${h}`} className="hover:text-primary">{label}</a></li>)}
        </ul>
        <div className="flex items-center gap-2 sm:gap-3">
          <LangToggle />
          <a href="/#diagnostico" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
            {t({ es: "Diagnóstico", en: "Diagnosis" })}
          </a>
        </div>
      </nav>
    </header>
  );
}

export function Footer() {
  const t = useT();
  return (
    <footer className="bg-deep text-deep-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div><Logo inverted /><p className="mt-4 text-sm opacity-80">{t({ es: "Lo hacemos con BIOS, nuestra plataforma de datos.", en: "Powered by BIOS, our data platform." })}</p></div>
        <div className="text-sm"><p className="font-semibold">{t({ es: "Contacto", en: "Contact" })}</p>
          <p className="mt-2"><a className="underline-offset-4 hover:underline" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
          <p className="mt-1"><a className="underline-offset-4 hover:underline" href={waLink(t(waMsg))} onClick={() => track("clic_whatsapp", { lugar: "footer" })}>WhatsApp {CONTACT.whatsappLabel}</a></p></div>
        <div className="grid content-start gap-1 text-sm">
          <p className="font-semibold">{t({ es: "Sectores", en: "Sectors" })}</p>
          <Link to="/" className="mt-1 underline-offset-4 hover:underline">{t({ es: "Restaurantes y franquicias", en: "Restaurants and franchises" })}</Link>
          {SECTORES.map((s) => (
            <Link key={s.slug} to="/sectores/$giro" params={{ giro: s.slug }} className="underline-offset-4 hover:underline">{t(s.nombre)}</Link>
          ))}
        </div>
        <div className="grid content-start gap-1 text-sm">
          <p className="font-semibold">Legal</p>
          <Link to="/aviso-de-privacidad" className="mt-1 underline-offset-4 hover:underline">{t({ es: "Aviso de privacidad", en: "Privacy notice" })}</Link>
          <Link to="/terminos-y-condiciones" className="underline-offset-4 hover:underline">{t({ es: "Términos y condiciones", en: "Terms and conditions" })}</Link>
          <Link to="/politica-de-cookies" className="underline-offset-4 hover:underline">{t({ es: "Política de cookies", en: "Cookie policy" })}</Link>
          <p className="mt-2 opacity-70">© {new Date().getFullYear()} Grain Consulting</p></div>
      </div>
    </footer>
  );
}

export function WhatsAppFab() {
  const t = useT();
  return (
    <a href={waLink(t(waMsg))} target="_blank" rel="noreferrer" aria-label={t({ es: "Escríbenos por WhatsApp", en: "Message us on WhatsApp" })}
      onClick={() => track("clic_whatsapp", { lugar: "flotante" })}
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 hover:bg-deep">
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}
