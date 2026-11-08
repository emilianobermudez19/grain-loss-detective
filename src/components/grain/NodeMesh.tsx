import { useEffect, useRef } from "react";

/** Subtle interactive node mesh. `pulse` changes light up and connect extra nodes. */
export function NodeMesh({ pulse = 0, dark = false, className = "" }: { pulse?: number; dark?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const pulseRef = useRef(pulse);
  const lit = useRef<Map<number, number>>(new Map());

  useEffect(() => {
    if (pulse !== pulseRef.current) {
      pulseRef.current = pulse;
      for (let i = 0; i < 10; i++) lit.current.set(Math.floor(Math.random() * 400), 1);
    }
  }, [pulse]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const css = getComputedStyle(document.documentElement);
    const light = css.getPropertyValue("--secondary").trim() || "#CFE1D6";
    const green = css.getPropertyValue("--primary").trim() || "#2F7A5C";
    let w = 0, h = 0, gap = 34, raf = 0;
    let mouse = { x: -999, y: -999 };
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = w * devicePixelRatio; canvas.height = h * devicePixelRatio;
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      gap = w < 640 ? 28 : 36;
    };
    resize();
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const cols = Math.ceil(w / gap) + 1, rows = Math.ceil(h / gap) + 1;
      const pts: { x: number; y: number; a: number }[] = [];
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const x = i * gap + gap / 2, y = j * gap + gap / 2;
        const idx = (i * 31 + j * 17) % 400;
        const dist = Math.hypot(x - mouse.x, y - mouse.y);
        let a = Math.max(0, 1 - dist / 140);
        const l = lit.current.get(idx);
        if (l) a = Math.max(a, l);
        pts.push({ x, y, a });
        ctx.beginPath();
        ctx.arc(x, y, 1.6 + a * 2.6, 0, Math.PI * 2);
        ctx.fillStyle = a > 0.05 ? green : light;
        ctx.globalAlpha = dark ? 0.25 + a * 0.6 : 0.55 + a * 0.45;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      const active = pts.filter((p) => p.a > 0.3);
      ctx.strokeStyle = green;
      for (let i = 0; i < active.length; i++) for (let k = i + 1; k < active.length; k++) {
        const p = active[i]!, q = active[k]!;
        if (Math.hypot(p.x - q.x, p.y - q.y) <= gap * 1.5) {
          ctx.globalAlpha = Math.min(p.a, q.a) * 0.6;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      lit.current.forEach((v, k) => (v < 0.02 ? lit.current.delete(k) : lit.current.set(k, v * 0.985)));
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, [dark]);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
