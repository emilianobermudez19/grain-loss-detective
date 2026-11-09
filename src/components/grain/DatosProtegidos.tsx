import { Link } from "@tanstack/react-router";
import { EyeOff, FileSignature, Lock, Trash2 } from "lucide-react";
import { useT, type Bi } from "@/lib/i18n";

const PUNTOS: { icon: typeof Lock; titulo: Bi; texto: Bi }[] = [
  {
    icon: FileSignature,
    titulo: { es: "Confidencialidad firmada", en: "Signed confidentiality" },
    texto: { es: "Firmamos un acuerdo de confidencialidad antes de recibir cualquier archivo.", en: "We sign a confidentiality agreement before receiving any file." },
  },
  {
    icon: EyeOff,
    titulo: { es: "Solo lo necesario", en: "Only what's needed" },
    texto: { es: "Pedimos ventas, compras y merma. No necesitamos nóminas, contraseñas ni datos personales de tus clientes.", en: "We ask for sales, purchases and waste. We don't need payroll, passwords or your customers' personal data." },
  },
  {
    icon: Lock,
    titulo: { es: "No se comparten", en: "Never shared" },
    texto: { es: "Tus números no se venden ni se muestran a nadie. Si publicamos estadísticas, son promedios anónimos de al menos 5 negocios.", en: "Your numbers are never sold or shown to anyone. Any statistics we publish are anonymous averages of at least 5 businesses." },
  },
  {
    icon: Trash2,
    titulo: { es: "Los borramos si lo pides", en: "Deleted on request" },
    texto: { es: "Al terminar, borramos tus archivos cuando nos lo pidas.", en: "When we finish, we delete your files whenever you ask." },
  },
];

/** "How we protect your data": answers the most common objection before the form. */
export function DatosProtegidos() {
  const t = useT();
  return (
    <section id="datos" className="border-y border-border bg-paper py-20">
      <div className="mx-auto max-w-6xl px-4">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">{t({ es: "Tus datos", en: "Your data" })}</p>
        <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t({ es: "Tus números se quedan entre nosotros.", en: "Your numbers stay between us." })}</h2>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PUNTOS.map(({ icon: Icon, titulo, texto }) => (
            <li key={titulo.es} className="rounded-xl bg-card p-6 ring-1 ring-border">
              <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
              <p className="mt-4 font-display font-semibold">{t(titulo)}</p>
              <p className="mt-2 text-sm text-muted-foreground">{t(texto)}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-muted-foreground">
          {t({ es: "Los detalles están en nuestro ", en: "Details are in our " })}
          <Link to="/aviso-de-privacidad" className="text-primary underline underline-offset-4">{t({ es: "aviso de privacidad", en: "privacy notice" })}</Link>.
        </p>
      </div>
    </section>
  );
}
