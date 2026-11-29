import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { CAL_LINK, DOLORES, GIROS, PROCESOS_DOLOR, REGISTROS, SUCURSALES, USA_IA, labelOf, recomendacion, type DolorId } from "@/lib/grain-data";
import { enviarDiagnostico } from "@/lib/diagnostico.functions";
import { crearPdfPrediagnostico } from "@/lib/pdf";
import { useLang, useT } from "@/lib/i18n";
import { track } from "@/lib/analytics";
import { Ticket, type TicketRow } from "./Ticket";
import { CalendarDays, Download, Eye, Loader2 } from "lucide-react";

const sel = "h-11 w-full rounded-md border border-input bg-card px-3 text-sm";

export function Diagnostico({ preset }: { preset: DolorId[] }) {
  const t = useT();
  const { lang } = useLang();
  const [paso, setPaso] = useState<"a" | "b" | "listo">("a");
  const [giro, setGiro] = useState("");
  const [sucursales, setSucursales] = useState("");
  const [registro, setRegistro] = useState("");
  const [usaIa, setUsaIa] = useState("");
  const [procesoDolor, setProcesoDolor] = useState("");
  const [dolores, setDolores] = useState<DolorId[]>(preset);
  const [detalle, setDetalle] = useState("");
  const [c, setC] = useState({ nombre: "", negocio: "", correo: "", whatsapp: "", website: "" });
  const [acepta, setAcepta] = useState(false);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [res, setRes] = useState<{ fecha: string; texto: string } | null>(null);
  const [folio] = useState(() => Math.floor(100 + Math.random() * 900));
  const started = useRef(Date.now());
  const begun = useRef(false);
  const send = useServerFn(enviarDiagnostico);

  useEffect(() => setDolores(preset), [preset]);

  const markStart = () => {
    if (begun.current) return;
    begun.current = true;
    track("inicio_diagnostico");
  };

  const toggle = (id: DolorId) => {
    markStart();
    setDolores((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));
  };

  const ticketRows = useMemo<TicketRow[]>(() => {
    const rows: TicketRow[] = [
      { kind: "item", label: t({ es: "Giro", en: "Business" }), value: labelOf(GIROS, giro, lang) },
      { kind: "item", label: t({ es: "Sucursales", en: "Locations" }), value: labelOf(SUCURSALES, sucursales, lang) },
      { kind: "item", label: t({ es: "Registro", en: "Tracking" }), value: labelOf(REGISTROS, registro, lang) },
      ...(usaIa ? [{ kind: "item" as const, label: t({ es: "Usa IA / chatbot", en: "Uses AI / chatbot" }), value: labelOf(USA_IA, usaIa, lang) }] : []),
      ...(procesoDolor ? [{ kind: "item" as const, label: t({ es: "Proceso", en: "Process" }), value: labelOf(PROCESOS_DOLOR, procesoDolor, lang) }] : []),
      { kind: "sep" },
    ];
    const fugas = dolores.map((id) => DOLORES.find((d) => d.id === id)).filter((d): d is (typeof DOLORES)[number] => Boolean(d));
    if (fugas.length) fugas.forEach((f) => rows.push({ kind: "item", label: `× ${t(f.fuga)}`, value: t(f.tiempo) }));
    else rows.push({ kind: "item", label: t({ es: "× Diagnóstico general", en: "× General diagnosis" }), value: t({ es: "30 días", en: "30 days" }) });
    rows.push({ kind: "sep" });
    recomendacion({ giro, sucursales, registro, dolores, usa_ia: usaIa, proceso_dolor: procesoDolor }, lang).forEach((line) => rows.push({ kind: "text", text: line }));
    return rows;
  }, [giro, sucursales, registro, usaIa, procesoDolor, dolores, lang, t]);

  const pasoA = (e: React.FormEvent) => {
    e.preventDefault();
    markStart();
    if (!giro || !sucursales || !registro) return setError(t({ es: "Completa giro, sucursales y cómo registras ventas.", en: "Please fill in business type, locations and how you track sales." }));
    setError("");
    track("ticket_generado", { fugas: dolores.join(","), sucursales });
    setPaso("b");
  };

  const pasoB = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acepta) return setError(t({ es: "Necesitamos que aceptes el aviso de privacidad.", en: "Please accept the privacy notice." }));
    if (!/^\S+@\S+\.\S+$/.test(c.correo)) return setError(t({ es: "Revisa tu correo.", en: "Please check your email." }));
    setError(""); setEnviando(true);
    try {
      const r = await send({
        data: {
          ...c, giro, sucursales, registro_ventas: registro,
          usa_ia: usaIa, proceso_dolor: procesoDolor,
          preocupaciones: dolores.map((id) => DOLORES.find((d) => d.id === id)?.titulo.es ?? id),
          detalle, acepta: true, startedAt: started.current, idioma: lang,
        },
      });
      if (!r.ok) setError(r.error);
      else {
        setRes({ fecha: r.fecha, texto: r.texto });
        setPaso("listo");
        track("envio_diagnostico", { fugas: dolores.join(","), idioma: lang });
      }
    } catch {
      setError(t({ es: "Revisa que tus datos estén completos e inténtalo de nuevo.", en: "Check that your details are complete and try again." }));
    } finally { setEnviando(false); }
  };

  const pdf = async (mode: "ver" | "bajar") => {
    if (!res?.texto) return;
    const doc = await crearPdfPrediagnostico({ negocio: c.negocio, fecha: res.fecha, texto: res.texto, idioma: lang });
    if (mode === "bajar") doc.save(`${lang === "en" ? "Prediagnosis" : "Prediagnostico"}-Grain-${c.negocio}.pdf`);
    else window.open(doc.output("bloburl"), "_blank");
  };

  const steps = [t({ es: "Tu pedido", en: "Your order" }), t({ es: "Tus datos", en: "Your details" }), t({ es: "Listo", en: "Done" })];

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
      <ol className="mb-6 flex gap-2 text-xs font-medium" aria-label={t({ es: "Pasos", en: "Steps" })}>
        {steps.map((label, i) => {
          const on = ["a", "b", "listo"].indexOf(paso) >= i;
          return <li key={label} className={`flex-1 rounded-full px-3 py-1.5 text-center ${on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{i + 1}. {label}</li>;
        })}
      </ol>

      {paso === "a" && (
        <form onSubmit={pasoA} onFocus={markStart} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="grid gap-1.5"><Label htmlFor="giro">{t({ es: "Giro", en: "Business type" })}</Label>
              <select id="giro" className={sel} value={giro} onChange={(e) => setGiro(e.target.value)}>
                <option value="">{t({ es: "Elige…", en: "Choose…" })}</option>
                {GIROS.map((g) => <option key={g.value} value={g.value}>{t(g.label)}</option>)}
              </select></div>
            <div className="grid gap-1.5"><Label htmlFor="suc">{t({ es: "Sucursales", en: "Locations" })}</Label>
              <select id="suc" className={sel} value={sucursales} onChange={(e) => setSucursales(e.target.value)}>
                <option value="">{t({ es: "Elige…", en: "Choose…" })}</option>
                {SUCURSALES.map((g) => <option key={g.value} value={g.value}>{t(g.label)}</option>)}
              </select></div>
            <div className="grid gap-1.5"><Label htmlFor="reg">{t({ es: "¿Cómo registras ventas?", en: "How do you track sales?" })}</Label>
              <select id="reg" className={sel} value={registro} onChange={(e) => setRegistro(e.target.value)}>
                <option value="">{t({ es: "Elige…", en: "Choose…" })}</option>
                {REGISTROS.map((g) => <option key={g.value} value={g.value}>{t(g.label)}</option>)}
              </select></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5"><Label htmlFor="usa-ia">{t({ es: "¿Ya usan IA o chatbot?", en: "Do you already use AI or a chatbot?" })}</Label>
              <select id="usa-ia" className={sel} value={usaIa} onChange={(e) => setUsaIa(e.target.value)}>
                <option value="">{t({ es: "Elige…", en: "Choose…" })}</option>
                {USA_IA.map((g) => <option key={g.value} value={g.value}>{t(g.label)}</option>)}
              </select></div>
            <div className="grid gap-1.5"><Label htmlFor="proceso">{t({ es: "¿Qué proceso duele más?", en: "Which process hurts the most?" })}</Label>
              <select id="proceso" className={sel} value={procesoDolor} onChange={(e) => setProcesoDolor(e.target.value)}>
                <option value="">{t({ es: "Elige…", en: "Choose…" })}</option>
                {PROCESOS_DOLOR.map((g) => <option key={g.value} value={g.value}>{t(g.label)}</option>)}
              </select></div>
          </div>
          <fieldset className="grid gap-2">
            <legend className="mb-1 text-sm font-medium">{t({ es: "¿Qué te preocupa?", en: "What worries you?" })}</legend>
            <div className="flex flex-wrap gap-2">
              {DOLORES.map((d) => (
                <button type="button" key={d.id} onClick={() => toggle(d.id)} aria-pressed={dolores.includes(d.id)}
                  className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${dolores.includes(d.id) ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:border-primary"}`}>
                  {t(d.titulo)}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-1.5"><Label htmlFor="det">{t({ es: "En una línea, ¿algo más que debamos saber?", en: "In one line, anything else we should know?" })}</Label>
            <Textarea id="det" rows={2} maxLength={500} value={detalle} onChange={(e) => setDetalle(e.target.value)}
              placeholder={t({ es: "Ej. Desde que subió el pollo no me salen las cuentas.", en: "E.g. Since chicken prices went up, the numbers don't add up." })} /></div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" size="lg" className="w-full sm:w-auto">{t({ es: "Ver mi comanda", en: "See my order ticket" })}</Button>
        </form>
      )}

      {paso === "b" && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <Ticket
            key={`${lang}-${folio}`}
            header={`${t({ es: "COMANDA", en: "ORDER" })} · #${folio}`}
            rows={ticketRows}
            footer={t({ es: "PEDIDO RECIBIDO · EN PREPARACIÓN", en: "ORDER RECEIVED · IN PREPARATION" })}
            step={0.22}
            className="-rotate-1 self-start"
          />
          <form onSubmit={pasoB} className="grid content-start gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">{t({ es: "Tu prediagnóstico", en: "Your pre-diagnosis" })}</p>
              <p className="mt-1.5 text-sm text-muted-foreground">{t({ es: "Déjanos tus datos y te preparamos tu prediagnóstico personalizado, con PDF y firma de Grain.", en: "Leave your details and we'll prepare your personalized pre-diagnosis, as a signed Grain PDF." })}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5"><Label htmlFor="n">{t({ es: "Nombre", en: "Name" })}</Label><Input id="n" required maxLength={100} value={c.nombre} onChange={(e) => setC({ ...c, nombre: e.target.value })} /></div>
              <div className="grid gap-1.5"><Label htmlFor="ng">{t({ es: "Negocio", en: "Business" })}</Label><Input id="ng" required maxLength={120} value={c.negocio} onChange={(e) => setC({ ...c, negocio: e.target.value })} /></div>
              <div className="grid gap-1.5"><Label htmlFor="em">{t({ es: "Correo", en: "Email" })}</Label><Input id="em" type="email" required maxLength={255} value={c.correo} onChange={(e) => setC({ ...c, correo: e.target.value })} /></div>
              <div className="grid gap-1.5"><Label htmlFor="wa">{t({ es: "WhatsApp (opcional)", en: "WhatsApp (optional)" })}</Label><Input id="wa" type="tel" maxLength={30} value={c.whatsapp} onChange={(e) => setC({ ...c, whatsapp: e.target.value })} /></div>
            </div>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={c.website} onChange={(e) => setC({ ...c, website: e.target.value })} />
            <label className="flex items-start gap-2.5 text-sm">
              <Checkbox checked={acepta} onCheckedChange={(v) => setAcepta(v === true)} className="mt-0.5" />
              <span>{t({ es: "Acepto el ", en: "I accept the " })}<Link to="/aviso-de-privacidad" className="text-primary underline" target="_blank">{t({ es: "aviso de privacidad", en: "privacy notice" })}</Link>{t({ es: " y los ", en: " and the " })}<Link to="/terminos-y-condiciones" className="text-primary underline" target="_blank">{t({ es: "términos y condiciones", en: "terms and conditions" })}</Link>.</span>
            </label>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <div className="flex flex-wrap gap-3">
              <Button type="button" variant="ghost" onClick={() => setPaso("a")}>{t({ es: "Atrás", en: "Back" })}</Button>
              <Button type="submit" size="lg" disabled={enviando}>
                {enviando ? <><Loader2 className="animate-spin" /> {t({ es: "En preparación…", en: "Preparing…" })}</> : t({ es: "Pedir mi prediagnóstico", en: "Get my pre-diagnosis" })}
              </Button>
            </div>
          </form>
        </div>
      )}

      {paso === "listo" && res && (
        <div className="grid gap-4">
          <h3 className="text-xl font-semibold">
            {t({ es: `Listo, ${c.nombre.split(" ")[0]}. Tu pedido está servido.`, en: `Done, ${c.nombre.split(" ")[0]}. Your order is served.` })}
          </h3>
          <p className="text-muted-foreground">{t({ es: "Te contactamos en máximo 2 días hábiles para revisarlo contigo.", en: "We'll reach out within 2 business days to go over it with you." })}</p>
          {res.texto ? (
            <>
              <div className="max-h-80 overflow-auto whitespace-pre-line rounded-xl bg-paper p-4 text-sm leading-relaxed">{res.texto}</div>
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => pdf("ver")} variant="outline"><Eye /> {t({ es: "Vista previa PDF", en: "Preview PDF" })}</Button>
                <Button onClick={() => pdf("bajar")}><Download /> {t({ es: "Descargar PDF", en: "Download PDF" })}</Button>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">{t({ es: "Tu prediagnóstico está en preparación; te lo hacemos llegar por correo.", en: "Your pre-diagnosis is being prepared; we'll send it by email." })}</p>
          )}
          {CAL_LINK && (
            <div className="mt-2 flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-primary/50 p-4">
              <p className="text-sm">{t({ es: "¿Quieres adelantar la llamada de 20 minutos?", en: "Want to book the 20-minute call now?" })}</p>
              <Button asChild variant="secondary">
                <a href={CAL_LINK} target="_blank" rel="noreferrer" onClick={() => track("clic_agenda")}><CalendarDays /> {t({ es: "Agendar llamada", en: "Book a call" })}</a>
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
