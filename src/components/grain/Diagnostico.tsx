import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  CAL_LINK,
  CONTACT,
  DOLORES,
  GIROS,
  REGISTROS,
  SUCURSALES,
  USA_IA,
  labelOf,
  recomendacion,
  waLink,
  type DolorId,
} from "@/lib/grain-data";
import { enviarDiagnostico, generarPrediagnosticoTexto } from "@/lib/diagnostico.functions";
import { crearPdfPrediagnostico } from "@/lib/pdf";
import { useLang, useT } from "@/lib/i18n";
import { track } from "@/lib/analytics";
import { Ticket, type TicketRow } from "./Ticket";
import { CalendarDays, Download, Eye, Loader2, MessageCircle, ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";

const sel = "h-11 w-full rounded-md border border-input bg-card px-3 text-sm";

export function Diagnostico({ preset }: { preset: DolorId[] }) {
  const t = useT();
  const { lang } = useLang();

  // Pasos: "1" (Dolores), "2" (3 preguntas cortas), "3" (Prediagnóstico + Formulario contacto fondo gratis), "confirmado" (Listo)
  const [paso, setPaso] = useState<"1" | "2" | "3" | "confirmado">("1");

  const [dolores, setDolores] = useState<DolorId[]>(preset);
  const [giro, setGiro] = useState("");
  const [sucursales, setSucursales] = useState("");
  const [registro, setRegistro] = useState("");
  const [usaIa, setUsaIa] = useState("");
  const [detalle, setDetalle] = useState("");

  const [c, setC] = useState({ nombre: "", negocio: "", correo: "", whatsapp: "", website: "" });
  const [acepta, setAcepta] = useState(false);
  const [error, setError] = useState("");
  const [generando, setGenerando] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const [textoPrediagnostico, setTextoPrediagnostico] = useState("");
  const [fechaPrediagnostico, setFechaPrediagnostico] = useState("");
  const [folio] = useState(() => Math.floor(100 + Math.random() * 900));
  /** Folio real que devuelve el servidor al guardar; prueba de que quedó registrado. */
  const [folioEnvio, setFolioEnvio] = useState("");

  const started = useRef(Date.now());
  const begun = useRef(false);

  const send = useServerFn(enviarDiagnostico);
  const pedirIA = useServerFn(generarPrediagnosticoTexto);

  useEffect(() => {
    if (preset.length > 0) {
      setDolores(preset);
    }
  }, [preset]);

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
      { kind: "item", label: t({ es: "Giro", en: "Business" }), value: labelOf(GIROS, giro, lang) || t({ es: "Por definir", en: "To define" }) },
      { kind: "item", label: t({ es: "Tamaño", en: "Size" }), value: labelOf(SUCURSALES, sucursales, lang) || t({ es: "Por definir", en: "To define" }) },
      { kind: "item", label: t({ es: "Registro", en: "Tracking" }), value: labelOf(REGISTROS, registro, lang) || t({ es: "Por definir", en: "To define" }) },
      { kind: "item", label: t({ es: "¿Usa IA?", en: "Uses AI?" }), value: labelOf(USA_IA, usaIa, lang) || t({ es: "Por definir", en: "To define" }) },
      { kind: "sep" },
    ];

    const fugas = dolores.map((id) => DOLORES.find((d) => d.id === id)).filter((d): d is (typeof DOLORES)[number] => Boolean(d));
    if (fugas.length) {
      fugas.forEach((f) => rows.push({ kind: "item", label: `× ${t(f.fuga)}`, value: t(f.tiempo) }));
    } else {
      rows.push({ kind: "item", label: t({ es: "× Auditoría inicial", en: "× Initial audit" }), value: t({ es: "2 semanas", en: "2 weeks" }) });
    }

    rows.push({ kind: "sep" });
    recomendacion({ giro, sucursales, registro, dolores, usa_ia: usaIa }, lang).forEach((line) =>
      rows.push({ kind: "text", text: line }),
    );

    return rows;
  }, [giro, sucursales, registro, usaIa, dolores, lang, t]);

  const irAPaso2 = () => {
    markStart();
    if (dolores.length === 0) {
      return setError(t({ es: "Elige al menos un dolor para continuar.", en: "Please pick at least one issue to continue." }));
    }
    setError("");
    setPaso("2");
  };

  const generarPrediagnostico = async (e: React.FormEvent) => {
    e.preventDefault();
    markStart();
    if (!giro || !sucursales || !registro || !usaIa) {
      return setError(
        t({
          es: "Completa giro, tamaño, cómo registran ventas y si ya usan IA.",
          en: "Please fill in business type, size, how you track sales and if you use AI.",
        }),
      );
    }
    setError("");
    setGenerando(true);

    try {
      const res = await pedirIA({
        data: {
          giro,
          sucursales,
          registro_ventas: registro,
          usa_ia: usaIa,
          preocupaciones: dolores.map((id) => DOLORES.find((d) => d.id === id)?.titulo.es ?? id),
          detalle,
          idioma: lang,
        },
      });

      const hoy = new Date().toLocaleDateString(lang === "en" ? "en-US" : "es-MX", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
      setFechaPrediagnostico(hoy);

      if (res?.texto) {
        setTextoPrediagnostico(res.texto);
      } else {
        // Fallback estructurado sin alucinaciones si no hay gateway activo
        const lineasRec = recomendacion({ giro, sucursales, registro, dolores, usa_ia: usaIa }, lang);
        setTextoPrediagnostico(
          [
            `1) ${lang === "en" ? "What we understand about your business" : "Lo que entendemos de tu negocio"}`,
            `- ${labelOf(GIROS, giro, lang)} · ${labelOf(SUCURSALES, sucursales, lang)} · ${labelOf(REGISTROS, registro, lang)} · IA: ${labelOf(USA_IA, usaIa, lang)}.`,
            "",
            `2) ${lang === "en" ? "Where the money or clients are probably slipping away" : "Dónde probablemente se está yendo el dinero o clientes"}`,
            ...dolores.map((id) => {
              const d = DOLORES.find((x) => x.id === id);
              return `- ${t(d?.fuga || { es: id, en: id })}: ${t(d?.solucion || { es: "", en: "" })}`;
            }),
            "",
            `3) ${lang === "en" ? "What we would measure first" : "Qué mediríamos primero"}`,
            `- ${lineasRec[0] || (lang === "en" ? "Initial audit with your real records" : "Auditoría inicial con tus registros reales")}`,
            "",
            `4) ${lang === "en" ? "What you would receive in the Complete Diagnosis" : "Qué recibirías en el Diagnóstico Completo"}`,
            `- ${lang === "en" ? "Every figure traced to its source, 3 concrete actions, and clear rules where people decide." : "Cada número trazado a su fuente, 3 acciones concretas y reglas claras donde la persona decide."}`,
            "",
            `5) ${lang === "en" ? "Next step" : "Siguiente paso"}`,
            `- ${lang === "en" ? "A short call with us to start your free Complete Diagnosis: one week with your real data." : "Una llamada corta con nosotros para arrancar tu Diagnóstico Completo gratis: una semana con tus datos reales."}`,
          ].join("\n"),
        );
      }

      setPaso("3");
      track("ticket_generado", { fugas: dolores.join(","), sucursales });
    } catch {
      setPaso("3");
    } finally {
      setGenerando(false);
    }
  };

  const enviarContacto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acepta) {
      return setError(t({ es: "Necesitamos que aceptes el aviso de privacidad.", en: "Please accept the privacy notice." }));
    }
    if (!/^\S+@\S+\.\S+$/.test(c.correo)) {
      return setError(t({ es: "Revisa tu correo.", en: "Please check your email." }));
    }
    setError("");
    setEnviando(true);

    try {
      const r = await send({
        data: {
          ...c,
          giro,
          sucursales,
          registro_ventas: registro,
          usa_ia: usaIa,
          preocupaciones: dolores.map((id) => DOLORES.find((d) => d.id === id)?.titulo.es ?? id),
          detalle,
          prediagnostico_texto: textoPrediagnostico,
          acepta: true,
          startedAt: started.current,
          idioma: lang,
        },
      });

      if (!r.ok) {
        setError(r.error);
      } else {
        setFolioEnvio(r.id ? String(r.id).slice(0, 8) : "");
        setPaso("confirmado");
        track("envio_diagnostico", { fugas: dolores.join(","), idioma: lang });
      }
    } catch (e) {
      // Una excepción aquí es una falla NUESTRA (red o servidor), no un dato
      // mal puesto del usuario. Decírselo como si se hubiera equivocado lo
      // hace abandonar y se pierde el lead (bug de captación, 30-nov-2026).
      console.error("enviarDiagnostico", e);
      setError(
        t({
          es: "No pudimos enviar tu solicitud por una falla de nuestro lado. Inténtalo otra vez o escríbenos por WhatsApp y la tomamos de inmediato.",
          en: "We couldn't send your request due to a problem on our side. Try again or message us on WhatsApp and we'll take it right away.",
        }),
      );
    } finally {
      setEnviando(false);
    }
  };

  const pdf = async (mode: "ver" | "bajar") => {
    if (!textoPrediagnostico) return;
    const doc = await crearPdfPrediagnostico({
      negocio: c.negocio || (lang === "en" ? "Your Business" : "Tu Negocio"),
      fecha: fechaPrediagnostico || new Date().toISOString().slice(0, 10),
      texto: textoPrediagnostico,
      idioma: lang,
    });
    if (mode === "bajar") {
      doc.save(`${lang === "en" ? "Prediagnosis" : "Prediagnostico"}-Grain-${c.negocio || "Negocio"}.pdf`);
    } else {
      window.open(doc.output("bloburl"), "_blank");
    }
  };

  const stepsLabels = [
    t({ es: "1. ¿Qué te duele hoy?", en: "1. What hurts today?" }),
    t({ es: "2. Tres preguntas", en: "2. Three questions" }),
    t({ es: "3. Prediagnóstico", en: "3. Pre-diagnosis" }),
  ];

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
      {paso !== "confirmado" && (
        <ol className="mb-8 flex gap-2 text-xs font-medium" aria-label={t({ es: "Pasos", en: "Steps" })}>
          {stepsLabels.map((label, i) => {
            const stepNum = i + 1;
            const currentNum = paso === "1" ? 1 : paso === "2" ? 2 : 3;
            const on = currentNum >= stepNum;
            return (
              <li
                key={label}
                className={`flex-1 rounded-full px-3 py-1.5 text-center transition-colors ${
                  on ? "bg-primary text-primary-foreground font-semibold" : "bg-muted text-muted-foreground"
                }`}
              >
                {label}
              </li>
            );
          })}
        </ol>
      )}

      {/* PASO 1: ¿Qué te duele hoy? */}
      {paso === "1" && (
        <div className="grid gap-6">
          <div>
            <h3 className="font-display text-xl font-bold sm:text-2xl">
              {t({ es: "¿Qué te duele hoy en tu negocio?", en: "What hurts today in your business?" })}
            </h3>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {t({
                es: "Elige uno o varios. Adaptamos la auditoría a tus fugas reales de dinero, clientes o control.",
                en: "Pick one or more. We adapt the audit to your actual leaks in money, customers, or control.",
              })}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {DOLORES.map((d) => {
              const on = dolores.includes(d.id);
              return (
                <button
                  type="button"
                  key={d.id}
                  onClick={() => toggle(d.id)}
                  aria-pressed={on}
                  className={`flex flex-col justify-between rounded-xl border-2 p-4 text-left transition-all ${
                    on ? "border-primary bg-primary/5 shadow-sm" : "border-border bg-card hover:border-primary/60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold">{t(d.titulo)}</span>
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs ${
                        on ? "border-primary bg-primary text-primary-foreground font-bold" : "border-border"
                      }`}
                    >
                      {on ? "✓" : ""}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">{t({ es: "Fuga:", en: "Leak:" })}</span> {t(d.fuga)}
                  </p>
                </button>
              );
            })}
          </div>

          {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}

          <div className="flex justify-end">
            <Button size="lg" onClick={irAPaso2} className="w-full sm:w-auto">
              {t({ es: "Siguiente: 3 preguntas rápidas", en: "Next: 3 quick questions" })} <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* PASO 2: 3 preguntas cortas */}
      {paso === "2" && (
        <form onSubmit={generarPrediagnostico} className="grid gap-5">
          <div>
            <h3 className="font-display text-xl font-bold sm:text-2xl">
              {t({ es: "Tres preguntas cortas sobre cómo operas", en: "Three quick questions on how you operate" })}
            </h3>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {t({
                es: "No inventamos datos: con esto estructuramos tu prediagnóstico instantáneo.",
                en: "We don't invent data: this structures your instant pre-diagnosis.",
              })}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="giro">{t({ es: "1. Giro de tu negocio", en: "1. Business type" })}</Label>
              <select id="giro" className={sel} value={giro} onChange={(e) => setGiro(e.target.value)}>
                <option value="">{t({ es: "Elige…", en: "Choose…" })}</option>
                {GIROS.map((g) => (
                  <option key={g.value} value={g.value}>{t(g.label)}</option>
                ))}
              </select>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="suc">{t({ es: "2. Tamaño (sucursales o personas)", en: "2. Size (locations or staff)" })}</Label>
              <select id="suc" className={sel} value={sucursales} onChange={(e) => setSucursales(e.target.value)}>
                <option value="">{t({ es: "Elige…", en: "Choose…" })}</option>
                {SUCURSALES.map((g) => (
                  <option key={g.value} value={g.value}>{t(g.label)}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="reg">{t({ es: "3. ¿Cómo registran ventas y conversaciones?", en: "3. How do you track sales & chats?" })}</Label>
              <select id="reg" className={sel} value={registro} onChange={(e) => setRegistro(e.target.value)}>
                <option value="">{t({ es: "Elige…", en: "Choose…" })}</option>
                {REGISTROS.map((g) => (
                  <option key={g.value} value={g.value}>{t(g.label)}</option>
                ))}
              </select>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="usa-ia">{t({ es: "¿Ya usan IA o chatbot en su operación?", en: "Do you already use AI or chatbots?" })}</Label>
              <select id="usa-ia" className={sel} value={usaIa} onChange={(e) => setUsaIa(e.target.value)}>
                <option value="">{t({ es: "Elige…", en: "Choose…" })}</option>
                {USA_IA.map((g) => (
                  <option key={g.value} value={g.value}>{t(g.label)}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="det">{t({ es: "En una línea, ¿algo más que debamos saber? (opcional)", en: "In one line, anything else we should know? (optional)" })}</Label>
            <Textarea
              id="det"
              rows={2}
              maxLength={500}
              value={detalle}
              onChange={(e) => setDetalle(e.target.value)}
              placeholder={t({
                es: "Ej. Sentimos que el bot promete cosas fuera de inventario, o que una sucursal gasta mucho más.",
                en: "E.g. We feel the chatbot overpromises out-of-stock items, or one branch spends way more.",
              })}
            />
          </div>

          {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}

          <div className="flex flex-wrap justify-between gap-3">
            <Button type="button" variant="outline" onClick={() => setPaso("1")}>
              <ArrowLeft className="mr-2 h-4 w-4" /> {t({ es: "Atrás", en: "Back" })}
            </Button>
            <Button type="submit" size="lg" disabled={generando}>
              {generando ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> {t({ es: "Preparando tu comanda…", en: "Preparing your ticket…" })}
                </>
              ) : (
                <>
                  {t({ es: "Generar prediagnóstico instantáneo", en: "Generate instant pre-diagnosis" })} <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </form>
      )}

      {/* PASO 3: Prediagnóstico instantáneo + Solicitud de Diagnóstico a Fondo Gratis */}
      {paso === "3" && (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          {/* Columna Izquierda: Ticket y prediagnóstico */}
          <div className="space-y-4">
            <Ticket
              key={`${lang}-${folio}`}
              header={`${t({ es: "COMANDA", en: "ORDER" })} · #${folio}`}
              rows={ticketRows}
              footer={t({ es: "EVIDENCIA TRAZADA · SIN NÚMEROS MÁGICOS", en: "TRACED EVIDENCE · NO MAGIC NUMBERS" })}
              step={0.25}
              className="-rotate-1 self-start"
            />

            {textoPrediagnostico && (
              <div className="rounded-xl border border-border bg-paper p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                  {t({ es: "Prediagnóstico preliminar", en: "Preliminary pre-diagnosis" })}
                </p>
                <div className="mt-2 max-h-72 overflow-auto whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
                  {textoPrediagnostico}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => pdf("ver")}>
                    <Eye className="mr-1.5 h-3.5 w-3.5" /> {t({ es: "Ver PDF", en: "View PDF" })}
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => pdf("bajar")}>
                    <Download className="mr-1.5 h-3.5 w-3.5" /> {t({ es: "Descargar PDF", en: "Download PDF" })}
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Columna Derecha: El cierre con el Diagnóstico Completo gratis */}
          <div className="rounded-xl border-2 border-primary/40 bg-card p-6 shadow-sm">
            <div className="border-b border-border pb-4">
              <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary uppercase tracking-wide">
                {t({ es: "Paso 3 de 3", en: "Step 3 of 3" })}
              </span>
              <h3 className="mt-2 font-display text-2xl font-bold">
                {t({ es: "¿Quieres tu Diagnóstico Completo gratis?", en: "Want your free Complete Diagnosis?" })}
              </h3>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {t({
                  es: "Déjanos tu teléfono y correo y te contactamos en máximo 2 días hábiles para revisar tus datos reales contigo.",
                  en: "Leave your phone and email and we'll reach out within 2 business days to review your real numbers in depth with you.",
                })}
              </p>
            </div>

            <form onSubmit={enviarContacto} className="mt-5 grid content-start gap-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <Label htmlFor="n">{t({ es: "Tu nombre", en: "Your name" })}</Label>
                  <Input id="n" required maxLength={100} value={c.nombre} onChange={(e) => setC({ ...c, nombre: e.target.value })} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="ng">{t({ es: "Nombre de tu negocio", en: "Business name" })}</Label>
                  <Input id="ng" required maxLength={120} value={c.negocio} onChange={(e) => setC({ ...c, negocio: e.target.value })} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="em">{t({ es: "Correo electrónico", en: "Email address" })}</Label>
                  <Input id="em" type="email" required maxLength={255} value={c.correo} onChange={(e) => setC({ ...c, correo: e.target.value })} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="wa">{t({ es: "Teléfono / WhatsApp", en: "Phone / WhatsApp" })}</Label>
                  <Input id="wa" type="tel" required maxLength={30} value={c.whatsapp} onChange={(e) => setC({ ...c, whatsapp: e.target.value })} />
                </div>
              </div>

              {/* Honeypot */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={c.website} onChange={(e) => setC({ ...c, website: e.target.value })} />

              <label className="flex items-start gap-2.5 text-xs text-muted-foreground">
                <Checkbox checked={acepta} onCheckedChange={(v) => setAcepta(v === true)} className="mt-0.5" />
                <span>
                  {t({ es: "Acepto el ", en: "I accept the " })}
                  <Link to="/aviso-de-privacidad" className="text-primary underline" target="_blank">
                    {t({ es: "aviso de privacidad", en: "privacy notice" })}
                  </Link>
                  {t({ es: " y los ", en: " and the " })}
                  <Link to="/terminos-y-condiciones" className="text-primary underline" target="_blank">
                    {t({ es: "términos y condiciones", en: "terms and conditions" })}
                  </Link>
                  . {t({ es: "Tus datos son confidenciales.", en: "Your data is strictly confidential." })}
                </span>
              </label>

              {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}

              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <Button type="button" variant="ghost" size="sm" onClick={() => setPaso("2")}>
                  <ArrowLeft className="mr-1.5 h-3.5 w-3.5" /> {t({ es: "Modificar preguntas", en: "Edit answers" })}
                </Button>
                <Button type="submit" size="lg" disabled={enviando} className="w-full sm:w-auto">
                  {enviando ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> {t({ es: "Enviando solicitud…", en: "Sending request…" })}
                    </>
                  ) : (
                    t({ es: "Pedir mi Diagnóstico Completo gratis", en: "Request my free Complete Diagnosis" })
                  )}
                </Button>
              </div>

              <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-primary" />
                {t({
                  es: "Sin compromiso de compra. Tu caso lo lleva Emiliano Bermúdez, fundador de Grain.",
                  en: "No purchase commitment. Your case is led by Emiliano Bermúdez, Grain's founder.",
                })}
              </p>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRMADO: Cierre directo y sobrio */}
      {paso === "confirmado" && (
        <div className="mx-auto max-w-xl py-6 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            ✓
          </span>
          <h3 className="mt-4 font-display text-2xl font-bold sm:text-3xl">
            {t({
              es: `Listo, ${c.nombre.split(" ")[0]}. Tu solicitud quedó registrada.`,
              en: `Done, ${c.nombre.split(" ")[0]}. Your request is on record.`,
            })}
          </h3>
          <p className="mt-3 text-base text-muted-foreground">
            {t({
              es: `Recibimos los datos de ${c.negocio}. Te contactamos en máximo 2 días hábiles para arrancar tu Diagnóstico Completo gratis, y llegas a esa llamada con tu prediagnóstico ya preparado.`,
              en: `We received ${c.negocio}'s details. We'll contact you within 2 business days to start your free Complete Diagnosis, and you'll arrive at that call with your pre-diagnosis ready.`,
            })}
          </p>

          {/* Comprobante visible: el folio es la prueba de que sí se guardó. */}
          <div className="mx-auto mt-5 inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-xl border border-border bg-paper px-4 py-3 text-sm">
            <span className="font-medium text-foreground">
              {t({ es: "Solicitud registrada", en: "Request on record" })}
            </span>
            {folioEnvio && (
              <span className="font-mono text-xs text-muted-foreground">
                {t({ es: "Folio", en: "Ref" })} {folioEnvio.toUpperCase()}
              </span>
            )}
            <span className="font-mono text-xs text-muted-foreground">
              {new Date().toLocaleDateString(lang === "en" ? "en-US" : "es-MX", { day: "numeric", month: "short", year: "numeric" })}
            </span>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            {t({
              es: "Si algo no te llega, escríbenos por WhatsApp con tu folio y lo retomamos.",
              en: "If anything doesn't arrive, message us on WhatsApp with your ref and we'll pick it up.",
            })}
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {textoPrediagnostico && (
              <Button onClick={() => pdf("bajar")} variant="outline" size="lg">
                <Download className="mr-2 h-4 w-4" /> {t({ es: "Descargar prediagnóstico en PDF", en: "Download pre-diagnosis PDF" })}
              </Button>
            )}
            <Button asChild size="lg">
              <a
                href={waLink(
                  folioEnvio
                    ? `Hola Grain, acabo de pedir mi Diagnóstico Completo gratis para ${c.negocio}. Folio ${folioEnvio.toUpperCase()}.`
                    : `Hola Grain, acabo de pedir mi Diagnóstico Completo gratis para ${c.negocio}`,
                )}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle className="mr-2 h-4 w-4" /> WhatsApp {CONTACT.whatsappLabel}
              </a>
            </Button>
          </div>

          {CAL_LINK && (
            <div className="mt-8 rounded-xl border border-dashed border-primary/50 bg-paper p-5 text-center">
              <p className="text-sm font-medium">
                {t({ es: "¿Prefieres elegir horario ahora mismo?", en: "Prefer to pick a time right now?" })}
              </p>
              <Button asChild variant="secondary" className="mt-3">
                <a href={CAL_LINK} target="_blank" rel="noreferrer" onClick={() => track("clic_agenda")}>
                  <CalendarDays className="mr-2 h-4 w-4" /> {t({ es: "Agendar llamada de 20 minutos", en: "Book 20-minute call" })}
                </a>
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}