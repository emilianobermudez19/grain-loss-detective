import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Logo } from "@/components/grain/Logo";
import { crearPdfPrediagnostico } from "@/lib/pdf";
import { Eye, LogOut } from "lucide-react";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Panel interno · Grain Consulting" },
      { name: "description", content: "Panel interno de solicitudes de diagnóstico." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Panel interno · Grain Consulting" },
      { property: "og:description", content: "Uso interno del equipo Grain." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Admin,
});

const ESTADOS = ["nuevo", "contactado", "llamada agendada", "piloto", "cliente", "descartado"];
type Row = {
  id: string; fecha: string; nombre: string; negocio: string; correo: string; whatsapp: string | null;
  giro: string | null; sucursales: string | null; registro_ventas: string | null; preocupaciones: string[];
  usa_ia: string | null; proceso_dolor: string | null; detalle: string | null; prediagnostico_texto: string | null;
  estado: string; notas: string | null;
};

function Admin() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  if (session === undefined) return null;
  return session ? <Panel /> : <Login />;
}

function Login() {
  const [modo, setModo] = useState<"in" | "up">("in");
  const [email, setEmail] = useState(""); const [pass, setPass] = useState("");
  const [msg, setMsg] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg("");
    if (modo === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
      if (error) setMsg("Correo o contraseña incorrectos.");
    } else {
      const { error } = await supabase.auth.signUp({ email, password: pass, options: { emailRedirectTo: `${window.location.origin}/admin` } });
      setMsg(error ? error.message : "Revisa tu correo para confirmar tu cuenta.");
    }
  };
  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-4">
      <form onSubmit={submit} className="grid w-full max-w-sm gap-4 rounded-2xl border border-border bg-card p-8">
        <Logo />
        <h1 className="text-xl font-semibold">{modo === "in" ? "Entrar al panel" : "Crear cuenta del equipo"}</h1>
        <div className="grid gap-1.5"><Label htmlFor="e">Correo</Label><Input id="e" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div className="grid gap-1.5"><Label htmlFor="p">Contraseña</Label><Input id="p" type="password" required minLength={8} value={pass} onChange={(e) => setPass(e.target.value)} /></div>
        {msg && <p className="text-sm text-muted-foreground" role="alert">{msg}</p>}
        <Button type="submit">{modo === "in" ? "Entrar" : "Crear cuenta"}</Button>
        <button type="button" className="text-sm text-primary underline" onClick={() => setModo(modo === "in" ? "up" : "in")}>
          {modo === "in" ? "Crear cuenta" : "Ya tengo cuenta"}
        </button>
      </form>
    </main>
  );
}

function Panel() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [esAdmin, setEsAdmin] = useState<boolean | null>(null);
  const [filtro, setFiltro] = useState("todos");
  const [abierto, setAbierto] = useState<Row | null>(null);

  const cargar = async () => {
    const { data } = await supabase.from("diagnosticos").select("*").order("fecha", { ascending: false });
    setRows((data ?? []) as Row[]);
  };
  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      const { data } = await supabase.rpc("has_role", { _user_id: u.user!.id, _role: "admin" });
      setEsAdmin(!!data);
      if (data) cargar();
    })();
  }, []);

  const update = async (id: string, patch: Partial<Row>) => {
    await supabase.from("diagnosticos").update(patch).eq("id", id);
    setRows((r) => r?.map((x) => (x.id === id ? { ...x, ...patch } : x)) ?? null);
    setAbierto((a) => (a && a.id === id ? { ...a, ...patch } : a));
  };
  const salir = async () => { await supabase.auth.signOut(); };

  if (esAdmin === false) return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <p>Tu cuenta no tiene acceso al panel.</p><Button variant="outline" onClick={salir}>Salir</Button>
    </main>
  );

  const vis = (rows ?? []).filter((r) => filtro === "todos" || r.estado === filtro);
  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-border bg-card"><div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4"><Logo /><Button variant="ghost" onClick={salir}><LogOut /> Salir</Button></div></header>
      <main className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="text-2xl font-bold">Solicitudes de diagnóstico</h1>
        <div className="mt-4 flex flex-wrap gap-2">
          {["todos", ...ESTADOS].map((e) => {
            const n = e === "todos" ? rows?.length : rows?.filter((r) => r.estado === e).length;
            return <button key={e} onClick={() => setFiltro(e)} className={`rounded-full border px-3 py-1 text-sm capitalize ${filtro === e ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}>{e} ({n ?? 0})</button>;
          })}
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_420px]">
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead className="bg-muted text-left"><tr><th className="p-3">Fecha</th><th className="p-3">Negocio</th><th className="p-3">Contacto</th><th className="p-3">Estado</th><th className="p-3" /></tr></thead>
              <tbody>
                {rows === null && <tr><td className="p-4" colSpan={5}>Cargando…</td></tr>}
                {rows && vis.length === 0 && <tr><td className="p-4 text-muted-foreground" colSpan={5}>Sin solicitudes.</td></tr>}
                {vis.map((r) => (
                  <tr key={r.id} className={`border-t border-border ${abierto?.id === r.id ? "bg-secondary/40" : ""}`}>
                    <td className="p-3 whitespace-nowrap">{new Date(r.fecha).toLocaleDateString("es-MX")}</td>
                    <td className="p-3"><p className="font-medium">{r.negocio}</p><p className="text-xs text-muted-foreground">{r.giro} · {r.sucursales} suc.</p></td>
                    <td className="p-3"><p>{r.nombre}</p><p className="text-xs text-muted-foreground">{r.correo}</p></td>
                    <td className="p-3">
                      <select aria-label="Estado" className="rounded border border-input bg-background px-2 py-1 capitalize" value={r.estado} onChange={(e) => update(r.id, { estado: e.target.value })}>
                        {ESTADOS.map((e) => <option key={e}>{e}</option>)}
                      </select>
                    </td>
                    <td className="p-3"><Button size="sm" variant="ghost" onClick={() => setAbierto(r)} aria-label="Ver"><Eye /></Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {abierto && <Detalle key={abierto.id} r={abierto} onSave={(notas) => update(abierto.id, { notas })} />}
        </div>
      </main>
    </div>
  );
}

function Detalle({ r, onSave }: { r: Row; onSave: (n: string) => void }) {
  const [notas, setNotas] = useState(r.notas ?? "");
  const verPdf = async () => {
    if (!r.prediagnostico_texto) return;
    const doc = await crearPdfPrediagnostico({ negocio: r.negocio, fecha: r.fecha, texto: r.prediagnostico_texto });
    window.open(doc.output("bloburl"), "_blank");
  };
  return (
    <aside className="h-fit rounded-xl border border-border bg-card p-5 lg:sticky lg:top-6">
      <h2 className="text-lg font-semibold">{r.negocio}</h2>
      <dl className="mt-3 grid grid-cols-[110px_1fr] gap-y-1 text-sm">
        <dt className="text-muted-foreground">Nombre</dt><dd>{r.nombre}</dd>
        <dt className="text-muted-foreground">Correo</dt><dd>{r.correo}</dd>
        <dt className="text-muted-foreground">WhatsApp</dt><dd>{r.whatsapp || "—"}</dd>
        <dt className="text-muted-foreground">Registro</dt><dd>{r.registro_ventas}</dd>
        <dt className="text-muted-foreground">Usa IA</dt><dd>{r.usa_ia || "—"}</dd>
        <dt className="text-muted-foreground">Proceso</dt><dd>{r.proceso_dolor || "—"}</dd>
        <dt className="text-muted-foreground">Preocupa</dt><dd>{r.preocupaciones.join(", ") || "—"}</dd>
        <dt className="text-muted-foreground">Detalle</dt><dd>{r.detalle || "—"}</dd>
      </dl>
      <p className="mt-4 text-sm font-semibold">Prediagnóstico</p>
      <div className="mt-1 max-h-64 overflow-auto whitespace-pre-line rounded-lg bg-paper p-3 text-xs leading-relaxed">{r.prediagnostico_texto || "No se generó."}</div>
      {r.prediagnostico_texto && <Button size="sm" variant="outline" className="mt-2" onClick={verPdf}>Ver PDF</Button>}
      <Label htmlFor="notas" className="mt-4 block">Notas internas</Label>
      <Textarea id="notas" rows={4} className="mt-1" value={notas} onChange={(e) => setNotas(e.target.value)} />
      <Button size="sm" className="mt-2" onClick={() => onSave(notas)}>Guardar notas</Button>
    </aside>
  );
}
