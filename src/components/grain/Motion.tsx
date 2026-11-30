import { useEffect, useRef, useState, type ReactNode } from "react";

/** True once the element has entered the viewport (stays true). */
export function useInView<T extends Element>(threshold = 0.3) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (typeof IntersectionObserver === "undefined") return setSeen(true);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen, threshold]);
  return [ref, seen] as const;
}

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Counts from 0 to `value` when it scrolls into view; re-animates gently when
 * `value` changes.
 *
 * `immediate`: show the real value from the first paint instead of 0. Required
 * wherever the number reflects something the user just typed — a calculator
 * showing "$0" while its inputs clearly say otherwise reads as broken, and that
 * is exactly what happened before (bug visual, 30-nov-2026): the viewport gate
 * rendered format(0) on load and on the server.
 */
export function CountUp({
  value,
  format,
  className,
  immediate = false,
}: {
  value: number;
  format: (n: number) => string;
  className?: string;
  immediate?: boolean;
}) {
  const [ref, seen] = useInView<HTMLSpanElement>(0.4);
  const [shown, setShown] = useState(immediate ? value : 0);
  const from = useRef(immediate ? value : 0);
  useEffect(() => {
    if (!seen && !immediate) return;
    if (reduced()) {
      setShown(value);
      return;
    }
    const start = performance.now();
    const a = from.current;
    const dur = 900;
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      const v = a + (value - a) * eased;
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(step);
      else from.current = value;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [seen, value, immediate]);
  return <span ref={ref} className={className}>{format(immediate || seen ? shown : 0)}</span>;
}

/** Fades and lifts children into place when they enter the viewport. */
export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.15);
  return (
    <div ref={ref} className={`reveal ${seen ? "reveal-in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}
