import type { ReactNode } from "react";

export type TicketRow =
  | { kind: "item"; label: string; value?: string }
  | { kind: "text"; text: string }
  | { kind: "sep" }
  | { kind: "total"; label: string; value: string };

/** A restaurant order ticket that "prints" line by line. */
export function Ticket({ header, rows, footer, step = 0.35, className = "", children }: {
  header: string; rows: TicketRow[]; footer?: string; step?: number; className?: string; children?: ReactNode;
}) {
  let i = 0;
  const d = () => ({ animationDelay: `${0.15 + i++ * step}s` });
  return (
    <div className={`ticket-paper rounded-md bg-card p-6 font-mono text-sm shadow-xl ring-1 ring-border ${className}`}>
      <p className="ticket-line text-center text-xs tracking-widest text-muted-foreground" style={d()}>{header}</p>
      <p className="ticket-line my-3 border-t border-dashed border-border" style={d()} />
      {rows.map((r, k) => {
        if (r.kind === "sep") return <p key={k} className="ticket-line my-3 border-t border-dashed border-border" style={d()} />;
        if (r.kind === "text") return <p key={k} className="ticket-line py-1 leading-relaxed" style={d()}>{r.text}</p>;
        if (r.kind === "total")
          return (
            <p key={k} className="ticket-line flex font-bold text-primary" style={d()}>
              <span>{r.label}</span><span className="dotted-leader" /><span>{r.value}</span>
            </p>
          );
        return (
          <p key={k} className="ticket-line flex py-1.5" style={d()}>
            <span>{r.label}</span>
            {r.value !== undefined && <><span className="dotted-leader" /><span className="text-right">{r.value}</span></>}
          </p>
        );
      })}
      {footer && <p className="ticket-line mt-4 text-center text-xs tracking-widest text-muted-foreground" style={d()}>{footer}</p>}
      {children}
    </div>
  );
}
