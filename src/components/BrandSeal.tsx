export function BrandSeal({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Selo Relíquias do Carminho">
      <defs>
        <path id="seal-top" d="M 20 60 A 40 40 0 0 1 100 60" />
        <path id="seal-bottom" d="M 16 60 A 44 44 0 0 0 104 60" />
      </defs>
      <circle cx="60" cy="60" r="57" fill="var(--parchment)" stroke="var(--coffee)" strokeWidth="3" />
      <circle cx="60" cy="60" r="51" fill="none" stroke="var(--gold)" strokeWidth="1.5" />
      <circle cx="60" cy="60" r="31" fill="var(--carmine)" stroke="var(--gold)" strokeWidth="1.5" />
      <text fontFamily="Georgia, serif" fontSize="11" fontWeight="700" fill="var(--coffee)" letterSpacing="2">
        <textPath href="#seal-top" startOffset="50%" textAnchor="middle">RELÍQUIAS</textPath>
      </text>
      <text fontFamily="Georgia, serif" fontSize="10" fontWeight="700" fill="var(--coffee)" letterSpacing="1.5">
        <textPath href="#seal-bottom" startOffset="50%" textAnchor="middle" dominantBaseline="hanging">DO CARMINHO</textPath>
      </text>
      <circle cx="16" cy="60" r="2" fill="var(--carmine)" />
      <circle cx="104" cy="60" r="2" fill="var(--carmine)" />
      {[45, -45].map((rot) => (
        <g key={rot} transform={`rotate(${rot} 60 60)`} fill="none" stroke="var(--gold)" strokeWidth="3" strokeLinecap="round">
          <circle cx="60" cy="40" r="6" />
          <line x1="60" y1="46" x2="60" y2="82" />
          <line x1="60" y1="74" x2="66" y2="74" />
          <line x1="60" y1="80" x2="65" y2="80" />
        </g>
      ))}
    </svg>
  );
}
