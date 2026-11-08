import { Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { Logo } from "./Logo";
import { CONTACT, waLink } from "@/lib/grain-data";

export function Nav() {
  const items = [["#barra", "La barra"], ["#como", "Cómo trabajamos"], ["#carta", "La carta"], ["#diagnostico", "Diagnóstico"]];
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4" aria-label="Principal">
        <Link to="/" aria-label="Inicio"><Logo /></Link>
        <ul className="hidden gap-6 text-sm font-medium md:flex">
          {items.map(([h, t]) => <li key={h}><a href={`/${h}`} className="hover:text-primary">{t}</a></li>)}
        </ul>
        <a href="/#diagnostico" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Diagnóstico</a>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="bg-deep text-deep-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3">
        <div><Logo inverted /><p className="mt-4 text-sm opacity-80">Lo hacemos con BIOS, nuestra plataforma de datos.</p></div>
        <div className="text-sm"><p className="font-semibold">Contacto</p>
          <p className="mt-2"><a className="underline-offset-4 hover:underline" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
          <p className="mt-1"><a className="underline-offset-4 hover:underline" href={waLink()}>WhatsApp {CONTACT.whatsappLabel}</a></p></div>
        <div className="text-sm"><Link to="/aviso-de-privacidad" className="underline-offset-4 hover:underline">Aviso de privacidad</Link>
          <p className="mt-2 opacity-70">© {new Date().getFullYear()} Grain Consulting</p></div>
      </div>
    </footer>
  );
}

export function WhatsAppFab() {
  return (
    <a href={waLink()} target="_blank" rel="noreferrer" aria-label="Escríbenos por WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-deep md:hidden">
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}
