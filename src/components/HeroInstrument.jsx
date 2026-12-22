export default function HeroInstrument() {
  return (
    <svg
      viewBox="0 0 1000 680"
      className="h-full w-full"
      role="img"
      aria-label="Three-dimensional illustration of a precision surgical instrument with a machined steel shaft and a titanium fixation plate"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id="hi-bg" cx="44%" cy="28%" r="84%">
          <stop offset="0%" stopColor="#1b3d55" />
          <stop offset="50%" stopColor="#102639" />
          <stop offset="100%" stopColor="#06111c" />
        </radialGradient>

        <radialGradient id="hi-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#00b4cc" stopOpacity="0.36" />
          <stop offset="52%" stopColor="#00b4cc" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#00b4cc" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="hi-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7fe3f0" stopOpacity="0.16" />
          <stop offset="16%" stopColor="#7fe3f0" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#7fe3f0" stopOpacity="0" />
        </linearGradient>

        <linearGradient id="hi-steel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="7%" stopColor="#f8fbfd" />
          <stop offset="24%" stopColor="#dde8f0" />
          <stop offset="42%" stopColor="#b3c2ce" />
          <stop offset="60%" stopColor="#85939f" />
          <stop offset="78%" stopColor="#5b6772" />
          <stop offset="92%" stopColor="#3b4550" />
          <stop offset="100%" stopColor="#2a333c" />
        </linearGradient>

        <linearGradient id="hi-steel-soft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f2f7fa" />
          <stop offset="30%" stopColor="#b8c6d1" />
          <stop offset="70%" stopColor="#79868f" />
          <stop offset="100%" stopColor="#414b55" />
        </linearGradient>

        <linearGradient id="hi-teal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f0feff" />
          <stop offset="10%" stopColor="#a6f5ff" />
          <stop offset="28%" stopColor="#4fdcf0" />
          <stop offset="50%" stopColor="#0db8cf" />
          <stop offset="72%" stopColor="#0089a0" />
          <stop offset="90%" stopColor="#005f70" />
          <stop offset="100%" stopColor="#003b48" />
        </linearGradient>

        <linearGradient id="hi-plate-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbfdfe" />
          <stop offset="26%" stopColor="#e2ebf2" />
          <stop offset="62%" stopColor="#b6c4cf" />
          <stop offset="88%" stopColor="#8b99a5" />
          <stop offset="100%" stopColor="#6f7d88" />
        </linearGradient>

        <linearGradient id="hi-plate-side" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6f7d88" />
          <stop offset="45%" stopColor="#4d5862" />
          <stop offset="100%" stopColor="#2f3841" />
        </linearGradient>

        <linearGradient id="hi-screw" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor="#d8e3eb" />
          <stop offset="72%" stopColor="#9aa8b3" />
          <stop offset="100%" stopColor="#5d6975" />
        </linearGradient>

        <linearGradient id="hi-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="48%" stopColor="#ffffff" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        <mask id="hi-reflect-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="680">
          <rect x="0" y="456" width="1000" height="224" fill="url(#hi-fade)" />
        </mask>

        <filter id="hi-blur-tiny" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>

        <filter id="hi-blur-mid" x="-40%" y="-90%" width="180%" height="280%">
          <feGaussianBlur stdDeviation="8" />
        </filter>

        <filter id="hi-blur-wide" x="-50%" y="-140%" width="200%" height="380%">
          <feGaussianBlur stdDeviation="24" />
        </filter>

        <g id="hi-instrument">
          <path d="M-380 -23 L-428 -6 L-428 6 L-380 23 Z" fill="url(#hi-steel-soft)" />
          <path d="M-428 -6 L-434 0 L-428 6 Z" fill="#e9f1f6" opacity="0.9" />
          <path d="M-380 -21 L-424 -5 L-424 -3.4 L-380 -16 Z" fill="#ffffff" opacity="0.5" />

          <rect x="-382" y="-23" width="600" height="46" rx="23" fill="url(#hi-steel)" />

          <rect x="-368" y="-17" width="576" height="5.6" rx="2.8" fill="#ffffff" opacity="0.85" filter="url(#hi-blur-tiny)" />
          <rect x="-368" y="-8" width="576" height="2.4" rx="1.2" fill="#ffffff" opacity="0.28" filter="url(#hi-blur-tiny)" />
          <rect x="-368" y="16" width="576" height="3.4" rx="1.7" fill="#7fe3f0" opacity="0.5" filter="url(#hi-blur-tiny)" />

          <g fill="#0a1826" opacity="0.26">
            <rect x="96" y="-23" width="4" height="46" />
            <rect x="112" y="-23" width="4" height="46" />
            <rect x="128" y="-23" width="4" height="46" />
            <rect x="144" y="-23" width="4" height="46" />
            <rect x="160" y="-23" width="4" height="46" />
            <rect x="176" y="-23" width="4" height="46" />
            <rect x="192" y="-23" width="4" height="46" />
          </g>

          <g>
            <rect x="18" y="-23" width="6" height="46" fill="#0a1826" opacity="0.3" />
            <rect x="19.6" y="-23" width="2" height="46" fill="#ffffff" opacity="0.5" />
          </g>

          <rect x="212" y="-27" width="30" height="54" rx="13" fill="url(#hi-steel-soft)" />
          <rect x="216" y="-27" width="5" height="54" rx="2.5" fill="#ffffff" opacity="0.5" filter="url(#hi-blur-tiny)" />
          <rect x="236" y="-27" width="3" height="54" fill="#0a1826" opacity="0.4" />

          <rect x="242" y="-30" width="118" height="60" rx="30" fill="url(#hi-teal)" />
          <rect x="258" y="-23" width="72" height="8" rx="4" fill="#f4ffff" opacity="0.62" filter="url(#hi-blur-tiny)" />
          <rect x="258" y="15" width="72" height="6" rx="3" fill="#00404d" opacity="0.35" filter="url(#hi-blur-tiny)" />
          <ellipse cx="358" cy="0" rx="7" ry="29" fill="#00333e" opacity="0.8" />
          <ellipse cx="360" cy="-6" rx="3" ry="14" fill="#9ef3ff" opacity="0.45" />
        </g>
      </defs>

      <rect width="1000" height="680" fill="url(#hi-bg)" />
      <ellipse cx="460" cy="270" rx="400" ry="260" fill="url(#hi-glow)" />

      <rect y="456" width="1000" height="224" fill="url(#hi-floor)" />

      <ellipse cx="430" cy="470" rx="340" ry="30" fill="#02080f" opacity="0.6" filter="url(#hi-blur-wide)" />
      <ellipse cx="230" cy="452" rx="150" ry="15" fill="#02080f" opacity="0.55" filter="url(#hi-blur-mid)" />

      <g mask="url(#hi-reflect-mask)">
        <use href="#hi-instrument" transform="translate(0 912) scale(1 -1)" opacity="0.18" />
      </g>

      <g transform="translate(470 355) rotate(-12)">
        <use href="#hi-instrument" />
      </g>

      <g transform="translate(788 598) rotate(-10)">
        <ellipse cx="-6" cy="16" rx="136" ry="15" fill="#02080f" opacity="0.75" filter="url(#hi-blur-mid)" />

        <path
          d="M-118 -13 H118 a14 14 0 0 1 14 14 v5 a14 14 0 0 1 -14 14 H-118 a14 14 0 0 1 -14 -14 v-5 a14 14 0 0 1 14 -14 z"
          fill="url(#hi-plate-side)"
        />

        <rect x="-118" y="-27" width="236" height="36" rx="18" fill="url(#hi-plate-top)" />
        <rect x="-104" y="-23" width="208" height="4.4" rx="2.2" fill="#ffffff" opacity="0.7" filter="url(#hi-blur-tiny)" />
        <rect x="-104" y="2" width="208" height="3" rx="1.5" fill="#7fe3f0" opacity="0.3" filter="url(#hi-blur-tiny)" />

        <g>
          <ellipse cx="-84" cy="-9" rx="10" ry="6.4" fill="#07121d" opacity="0.95" />
          <ellipse cx="-84" cy="-10.8" rx="10" ry="6.4" fill="#c2cfd9" opacity="0.35" />
          <ellipse cx="84" cy="-9" rx="10" ry="6.4" fill="#07121d" opacity="0.95" />
          <ellipse cx="84" cy="-10.8" rx="10" ry="6.4" fill="#c2cfd9" opacity="0.35" />
        </g>

        <ellipse cx="0" cy="-6" rx="11.4" ry="7" fill="#07121d" opacity="0.95" />
        <ellipse cx="0" cy="-10" rx="11.4" ry="7" fill="url(#hi-screw)" />
        <path d="M-5.4 -13.2 L5.4 -13.2 L5.4 -7.6 L-5.4 -7.6 Z" fill="#33404b" opacity="0.85" />
        <path d="M-1.8 -14.6 L1.8 -14.6 L1.8 -6.2 L-1.8 -6.2 Z" fill="#33404b" opacity="0.85" />
        <ellipse cx="-4" cy="-12.6" rx="3.4" ry="1.6" fill="#ffffff" opacity="0.6" />
      </g>
    </svg>
  );
}
