import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Nav, Footer } from "./SiteChrome";
import { useT } from "@/lib/i18n";

export const LEGAL_UPDATED = "9 de noviembre de 2026";

/** Shared layout for the legal pages (written in Spanish, under Mexican law). */
export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  const t = useT();
  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-3xl px-4 pt-28 pb-20 leading-relaxed [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_p]:mt-3 [&_li]:mt-1.5 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">Legal</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{title}</h1>
        <p className="text-sm text-muted-foreground">Última actualización: {LEGAL_UPDATED}.</p>
        {t({ es: null, en: <p className="mt-4 rounded-lg bg-muted p-3 text-sm">This document is in Spanish because it is governed by Mexican law. Write to us if you need an English summary.</p> })}
        {children}
        <nav className="mt-12 flex flex-wrap gap-4 border-t border-border pt-6 text-sm" aria-label="Documentos legales">
          <Link to="/aviso-de-privacidad" className="text-primary underline-offset-4 hover:underline">Aviso de privacidad</Link>
          <Link to="/terminos-y-condiciones" className="text-primary underline-offset-4 hover:underline">Términos y condiciones</Link>
          <Link to="/politica-de-cookies" className="text-primary underline-offset-4 hover:underline">Política de cookies</Link>
        </nav>
      </main>
      <Footer />
    </div>
  );
}
