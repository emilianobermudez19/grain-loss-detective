import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { DOLORES, GIROS, REGISTROS, SUCURSALES, recomendacion, type DolorId } from "@/lib/grain-data";
import { enviarDiagnostico } from "@/lib/diagnostico.functions";
import { crearPdfPrediagnostico } from "@/lib/pdf";
import { Download, Eye, Loader2 } from "lucide-react";

const sel = "h-11 w-full rounded-md border border-input bg-card px-3 text-sm";

export function Diagnostico({ preset }: { preset: DolorId[] }) {
  const [paso, setPaso] = useState<"a" | "b" | "listo">("a");
  const [giro, setGiro] = useState("");
  const [sucursales, setSucursales] = useState("");
  const [registro, setRegistro] = useState("");
  const [dolores, setDolores] = useState<DolorId[]>(preset);
  const [detalle, setDetalle] = useState("");
  const [rec, setRec] = useState("");
  const [c, setC] = useState({ nombre: "", negocio: "", correo: "", whatsapp: "", website: "" });
  const [acepta, setAcepta] = useState(false);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [res, setRes] = useState<{ fecha: string; texto: string } | null>(null);
  const started = useRef(Date.now());
  const send = useServerFn(enviarDiagnostico);

  useEffect(() => setDolores(preset), [preset]);

  const toggle = (id: DolorId) => setDolores((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));

  const pasoA = (e: React.FormEvent) => {
    e.preventDefault();
    if (!giro || !sucursales || !registro) return setError("Completa giro, sucursales y cómo registras ventas.");
    setError("");
    setRec(recomendacion({ giro, sucursales, registro, dolores }));
    setPaso("b");
  };

  const pasoB = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acepta) return setError("Necesitamos que aceptes el aviso de privacidad.");
    if (!/^\S+@\S+\.\S+$/.test(c.correo)) return setError("Revisa tu correo.");
    setError(""); setEnviando(true);
    try {
      const r = await send({
        data: {
          ...c, giro, sucursales, registro_ventas: registro,
          preocupaciones: dolores.map((id) => DOLORES.find((d) => d.id === id)!.titulo),
          detalle, acepta: true, startedAt: started.current,
        },
      });
      if (!r.ok) setError(r.error);
      else { setRes({ fecha: r.fecha, texto: r.texto }); setPaso("listo"); }
    } catch {
      setError("Revisa que tus datos estén completos e inténtalo de nuevo.");
    } finally { setEnviando(false); }
  };

  const pdf = async (mode: "ver" | "bajar") => {
    if (!res?.texto) return;
    const doc = await crearPdfPrediagnostico({ negocio: c.negocio, fecha: res.fecha, texto: res.texto });
    if (mode === "bajar") doc.save(`Prediagnostico-Grain-${c.negocio}.pdf`);
    else window.open(doc.output("bloburl"), "_blank");
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
      <ol className="mb-6 flex gap-2 text-xs font-medium" aria-label="Pasos">
        {["Tu pedido", "Tus datos", "Listo"].map((t, i) => {
          const on = ["a", "b", "listo"].indexOf(paso) >= i;
          return <li key={t} className={`flex-1 rounded-full px-3 py-1.5 text-center ${on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{i + 1}. {t}</li>;
        })}
      </ol>

      {paso === "a" && (
        <form onSubmit={pasoA} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="grid gap-1.5"><Label htmlFor="giro">Giro</Label>
              <select id="giro" className={sel} value={giro} onChange={(e) => setGiro(e.target.value)}><option value="">Elige…</option>{GIROS.map((g) => <option key={g}>{g}</option>)}</select></div>
            <div className="grid gap-1.5"><Label htmlFor="suc">Sucursales</Label>
              <select id="suc" className={sel} value={sucursales} onChange={(e) => setSucursales(e.target.value)}><option value="">Elige…</option>{SUCURSALES.map((g) => <option key={g}>{g}</option>)}</select></div>
            <div className="grid gap-1.5"><Label htmlFor="reg">¿Cómo registras ventas?</Label>
              <select id="reg" className={sel} value={registro} onChange={(e) => setRegistro(e.target.value)}><option value="">Elige…</option>{REGISTROS.map((g) => <option key={g}>{g}</option>)}</select></div>
          </div>
          <fieldset className="grid gap-2">
            <legend className="mb-1 text-sm font-medium">¿Qué te preocupa?</legend>
            <div className="flex flex-wrap gap-2">
              {DOLORES.map((d) => (
                <button type="button" key={d.id} onClick={() => toggle(d.id)} aria-pressed={dolores.includes(d.id)}
                  className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${dolores.includes(d.id) ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:border-primary"}`}>
                  {d.titulo}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-1.5"><Label htmlFor="det">En una línea, ¿algo más que debamos saber?</Label>
            <Textarea id="det" rows={2} maxLength={500} value={detalle} onChange={(e) => setDetalle(e.target.value)} placeholder="Ej. Desde que subió el pollo no me salen las cuentas." /></div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" size="lg" className="w-full sm:w-auto">Ver por dónde empezar</Button>
        </form>
      )}

      {paso === "b" && (
        <form onSubmit={pasoB} className="grid gap-4">
          <div className="rounded-xl bg-secondary/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Recomendación del barista</p>
            <p className="mt-1.5 text-sm leading-relaxed">{rec}</p>
          </div>
          <p className="text-sm text-muted-foreground">Déjanos tus datos y te preparamos tu prediagnóstico personalizado.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5"><Label htmlFor="n">Nombre</Label><Input id="n" required maxLength={100} value={c.nombre} onChange={(e) => setC({ ...c, nombre: e.target.value })} /></div>
            <div className="grid gap-1.5"><Label htmlFor="ng">Negocio</Label><Input id="ng" required maxLength={120} value={c.negocio} onChange={(e) => setC({ ...c, negocio: e.target.value })} /></div>
            <div className="grid gap-1.5"><Label htmlFor="em">Correo</Label><Input id="em" type="email" required maxLength={255} value={c.correo} onChange={(e) => setC({ ...c, correo: e.target.value })} /></div>
            <div className="grid gap-1.5"><Label htmlFor="wa">WhatsApp (opcional)</Label><Input id="wa" type="tel" maxLength={30} value={c.whatsapp} onChange={(e) => setC({ ...c, whatsapp: e.target.value })} /></div>
          </div>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={c.website} onChange={(e) => setC({ ...c, website: e.target.value })} />
          <label className="flex items-start gap-2.5 text-sm">
            <Checkbox checked={acepta} onCheckedChange={(v) => setAcepta(v === true)} className="mt-0.5" />
            <span>Acepto el <Link to="/aviso-de-privacidad" className="text-primary underline" target="_blank">aviso de privacidad</Link>.</span>
          </label>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="ghost" onClick={() => setPaso("a")}>Atrás</Button>
            <Button type="submit" size="lg" disabled={enviando}>
              {enviando ? <><Loader2 className="animate-spin" /> En preparación…</> : "Pedir mi diagnóstico"}
            </Button>
          </div>
        </form>
      )}

      {paso === "listo" && res && (
        <div className="grid gap-4">
          <h3 className="text-xl font-semibold">Listo. Tu prediagnóstico está listo, {c.nombre.split(" ")[0]}.</h3>
          <p className="text-muted-foreground">Te contactamos en máximo 2 días hábiles.</p>
          {res.texto ? (
            <>
              <div className="max-h-80 overflow-auto whitespace-pre-line rounded-xl bg-paper p-4 text-sm leading-relaxed">{res.texto}</div>
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => pdf("ver")} variant="outline"><Eye /> Vista previa PDF</Button>
                <Button onClick={() => pdf("bajar")}><Download /> Descargar PDF</Button>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Tu prediagnóstico está en preparación; te lo hacemos llegar por correo.</p>
          )}
        </div>
      )}
    </div>
  );
}
