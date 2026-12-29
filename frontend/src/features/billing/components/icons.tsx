const PATHS = {
  check: "m8 12.5 2.7 2.7L16 9.500M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  clock: "M12 7.500V12l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  cross: "m9 9 6 6m0-6-6 6M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  award: "M17 9A5 5 0 1 1 7 9a5 5 0 0 1 10 0ZM9 13.500 8 21l4-2.500 4 2.500-1-7.500",
  download: "M12 4v11m-4-4 4 4 4-4M5 20h14",
  qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z",
  card: "M3 6h18v12H3zM3 10h18M6.500 14.500h4",
};

/** The text beside an icon always says the same, so screen readers skip it. */
export function Icon({ name, className = "size-4" }: { name: keyof typeof PATHS; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`shrink-0 ${className}`}>
      <path d={PATHS[name]} />
    </svg>
  );
}
