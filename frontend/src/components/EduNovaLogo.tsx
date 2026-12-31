export function EduNovaIcon({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="enCap" x1="16" y1="10" x2="48" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
        <linearGradient id="enE" x1="20" y1="22" x2="44" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <linearGradient id="enSwoosh" x1="12" y1="48" x2="52" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#d946ef" />
          <stop offset="50%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
      </defs>

      {/* Orbital Swoosh Ring behind */}
      <ellipse
        cx="32"
        cy="37"
        rx="23"
        ry="9"
        transform="rotate(-24 32 37)"
        stroke="url(#enSwoosh)"
        strokeWidth="4.2"
        strokeLinecap="round"
        opacity="0.95"
      />

      {/* Graduation Cap */}
      <path d="M32 10L12 19.5L32 28L52 19.5L32 10Z" fill="url(#enCap)" />
      <path d="M21 23.5V29C21 31.5 26 33.5 32 33.5C38 33.5 43 31.5 43 29V23.5" fill="#0284c7" opacity="0.85" />
      <path d="M47 21.5V31" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="47" cy="32" r="2.2" fill="#22d3ee" />

      {/* Bold Futuristic "E" */}
      <path
        d="M21 27H41V32.5H27.5V36.2H39V41.5H27.5V45.5H41.5V51H21V27Z"
        fill="url(#enE)"
      />

      {/* Front lower swoosh glint */}
      <path
        d="M14 45.5C19 52 38 51 50 38"
        stroke="url(#enSwoosh)"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}
