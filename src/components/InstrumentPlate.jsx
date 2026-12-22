import { cn } from '../lib/cn';

export default function InstrumentPlate({ className }) {
  return (
    <svg
      viewBox="0 0 400 300"
      className={cn('h-full w-full text-teal/60', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >

      <g strokeWidth="1" opacity="0.45">
        <path d="M20 20h12M26 14v12" />
        <path d="M368 20h12M374 14v12" />
        <path d="M20 268h12M26 262v12" />
        <path d="M368 268h12M374 262v12" />
      </g>

      <g>
        <rect x="64" y="132" width="216" height="14" rx="2" />

        <path d="M280 130 L346 118 L346 160 L280 148 Z" />
        <path d="M296 127v26" opacity="0.6" strokeWidth="1" />

        <path d="M64 132 L56 139 L64 146" />
      </g>

      <g strokeWidth="1" opacity="0.8">
        <path d="M104 132v14M144 132v14M184 132v14M224 132v14M264 132v14" />
        <path d="M104 122h0M144 118h0" />
      </g>
      <g
        fill="currentColor"
        stroke="none"
        fontSize="7.5"
        fontFamily="'JetBrains Mono', monospace"
        letterSpacing="1"
        opacity="0.85"
      >
        <text x="101" y="114">5</text>
        <text x="141" y="114">10</text>
        <text x="181" y="114">15</text>
        <text x="221" y="114">20</text>
        <text x="261" y="114">25</text>
      </g>

      <g strokeWidth="1" opacity="0.7">
        <path d="M56 196h290" />
        <path d="M56 188v16M346 188v16" />
        <path d="M56 196l8-4M56 196l8 4M346 196l-8-4M346 196l-8 4" />
      </g>
      <text
        x="201"
        y="216"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontSize="8.5"
        fontFamily="'JetBrains Mono', monospace"
        letterSpacing="2"
        opacity="0.9"
      >
        250 MM
      </text>

      <g strokeWidth="1" opacity="0.6">
        <path d="M300 148 L322 176" />
        <path d="M62 146 L40 176" />
      </g>
      <g fill="currentColor" stroke="none" fontSize="7.5" fontFamily="'JetBrains Mono', monospace" letterSpacing="1.2" opacity="0.85">
        <text x="326" y="184">LUER LOCK</text>
        <text x="8" y="184">BLUNT TIP</text>
      </g>

      <g fill="currentColor" stroke="none" fontSize="8" fontFamily="'JetBrains Mono', monospace" letterSpacing="1.6" opacity="0.8">
        <text x="20" y="250">FIG. 01 — INFILTRATION CANNULA</text>
        <text x="380" y="250" textAnchor="end">SCALE 1:1</text>
      </g>
    </svg>
  );
}
