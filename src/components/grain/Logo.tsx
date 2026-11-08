// Grain seal: 10x10 node grid; green "G" and graphite "C"/tail, recreated as vector.
export const SEAL_GREEN: [number, number][] = [
  [2, 1], [3, 1], [4, 1], [5, 1],
  [1, 2],
  [1, 3], [3, 3], [4, 3], [5, 3],
  [1, 4], [5, 4],
  [2, 5], [3, 5], [4, 5],
];
export const SEAL_DARK: [number, number][] = [
  [6, 4], [7, 4], [8, 4],
  [5, 5], [5, 6], [5, 7],
  [6, 8], [7, 8], [8, 8],
];

export function Seal({ className = "h-10 w-10", inverted = false }: { className?: string; inverted?: boolean }) {
  const grid = [];
  for (let x = 0; x < 10; x++) for (let y = 0; y < 10; y++) grid.push([x, y]);
  const g = inverted ? "var(--color-background)" : "var(--color-primary)";
  const d = inverted ? "var(--color-secondary)" : "var(--color-foreground)";
  return (
    <svg viewBox="-0.5 -0.5 10 10" className={className} aria-hidden="true">
      {grid.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={0.09} fill="var(--color-secondary)" opacity={inverted ? 0.35 : 1} />
      ))}
      {SEAL_GREEN.map(([x, y]) => <circle key={`g${x}${y}`} cx={x} cy={y} r={0.36} fill={g} />)}
      {SEAL_DARK.map(([x, y]) => <circle key={`d${x}${y}`} cx={x} cy={y} r={0.36} fill={d} />)}
    </svg>
  );
}

export function Logo({ inverted = false, className = "" }: { inverted?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} aria-label="Grain Consulting">
      <Seal className="h-9 w-9" inverted={inverted} />
      <span className="flex flex-col leading-none">
        <span className={`font-display text-lg font-bold tracking-tight ${inverted ? "text-deep-foreground" : "text-primary"}`}>GRAIN</span>
        <span className={`text-[0.6rem] tracking-[0.35em] ${inverted ? "text-secondary" : "text-foreground"}`}>CONSULTING</span>
      </span>
    </span>
  );
}
