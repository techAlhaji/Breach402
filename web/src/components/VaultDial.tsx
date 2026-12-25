"use client";

interface VaultDialProps {
  status: "LOCKED" | "BREACHED" | "SETTLED";
  active: boolean;
  tickKey: number;
  attempts: number;
  capacityPct: number;
}

const TICKS = Array.from({ length: 60 }, (_, i) => i * 6);
const RADIUS = 50;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function VaultDial({
  status,
  active,
  tickKey,
  attempts,
  capacityPct,
}: VaultDialProps) {
  const accentColor =
    status === "BREACHED"
      ? "#e5484d"
      : status === "SETTLED"
        ? "#52c48a"
        : active
          ? "#ff5722"
          : "#f2efe9";

  const clampedPct = Math.max(0, Math.min(100, capacityPct));
  const dashOffset = CIRCUMFERENCE * (1 - clampedPct / 100);

  return (
    <div
      key={tickKey}
      className="relative flex items-center justify-center animate-dial-tick select-none"
      aria-hidden="true"
    >
      <svg viewBox="0 0 128 128" className="h-32 w-32">
        {/* Outer micrometer ring */}
        <circle
          cx="64"
          cy="64"
          r="61"
          fill="none"
          stroke="rgba(242,239,233,0.09)"
          strokeWidth="1"
        />

        {/* 60 precision chronograph ticks */}
        {TICKS.map((deg, idx) => {
          const isCardinal = idx % 15 === 0;
          const isFive = idx % 5 === 0;
          return (
            <line
              key={deg}
              x1="64"
              y1={isCardinal ? "5" : isFive ? "7" : "9"}
              x2="64"
              y2="12"
              stroke={
                isCardinal
                  ? accentColor
                  : isFive
                    ? "rgba(242,239,233,0.3)"
                    : "rgba(242,239,233,0.12)"
              }
              strokeWidth={isCardinal ? "1.5" : "0.9"}
              transform={`rotate(${deg} 64 64)`}
            />
          );
        })}

        {/* Channel deposit capacity arc (fills clockwise with commitments) */}
        <circle
          cx="64"
          cy="64"
          r={RADIUS}
          fill="none"
          stroke="rgba(242,239,233,0.06)"
          strokeWidth="2"
        />
        <circle
          cx="64"
          cy="64"
          r={RADIUS}
          fill="none"
          stroke={status === "SETTLED" ? "#52c48a" : "#ff5722"}
          strokeWidth="2"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          strokeLinecap="butt"
          transform="rotate(-90 64 64)"
          style={{ transition: "stroke-dashoffset 400ms cubic-bezier(0.16, 1, 0.3, 1)" }}
        />

        {/* Rotating precision reticle */}
        <g className={active ? "vault-rotor-active" : "vault-rotor-idle"}>
          <circle
            cx="64"
            cy="64"
            r="39"
            fill="none"
            stroke="rgba(242,239,233,0.1)"
            strokeWidth="1"
            strokeDasharray="3 5"
          />
          <path
            d="M 64 25 A 39 39 0 0 1 103 64"
            fill="none"
            stroke={accentColor}
            strokeWidth="1.5"
            strokeLinecap="butt"
          />
          <path
            d="M 64 103 A 39 39 0 0 1 25 64"
            fill="none"
            stroke={accentColor}
            strokeOpacity="0.35"
            strokeWidth="1.25"
            strokeLinecap="butt"
          />
        </g>

        {/* Inner vault core */}
        <circle
          cx="64"
          cy="64"
          r="26"
          fill="#0e0e10"
          stroke={accentColor}
          strokeOpacity="0.4"
          strokeWidth="1"
        />

        {/* Core engraved telemetry */}
        {status === "BREACHED" ? (
          <g>
            <path
              d="M57 57 L71 71 M71 57 L57 71"
              stroke="#e5484d"
              strokeWidth="1.75"
              strokeLinecap="square"
            />
          </g>
        ) : status === "SETTLED" ? (
          <path
            d="M55 64.5 L61 70.5 L73.5 57"
            fill="none"
            stroke="#52c48a"
            strokeWidth="1.75"
            strokeLinecap="square"
          />
        ) : (
          <g>
            <text
              x="64"
              y="62"
              textAnchor="middle"
              fill="#f2efe9"
              fontSize="13"
              fontWeight="600"
              fontFamily="var(--font-mono), monospace"
            >
              {String(attempts).padStart(2, "0")}
            </text>
            <text
              x="64"
              y="74"
              textAnchor="middle"
              fill="#66635d"
              fontSize="7"
              letterSpacing="1.2"
              fontFamily="var(--font-mono), monospace"
            >
              {active ? "SIGNING" : "LOCKED"}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
