"use client";

interface VaultDialProps {
  status: "LOCKED" | "BREACHED" | "SETTLED";
  active: boolean;
  tickKey: number;
}

const TICKS = Array.from({ length: 24 }, (_, i) => i * 15);

export function VaultDial({ status, active, tickKey }: VaultDialProps) {
  const accentColor =
    status === "BREACHED"
      ? "#e5484d"
      : status === "SETTLED"
        ? "#52c48a"
        : active
          ? "#ff5722"
          : "#f2efe9";

  return (
    <div
      key={tickKey}
      className="relative flex items-center justify-center animate-dial-tick"
      aria-hidden="true"
    >
      <svg viewBox="0 0 128 128" className="h-28 w-28">
        {/* Outer calibrated bezel */}
        <circle
          cx="64"
          cy="64"
          r="58"
          fill="none"
          stroke="rgba(242,239,233,0.12)"
          strokeWidth="1"
        />

        {/* 24 precision degree ticks */}
        {TICKS.map((deg) => {
          const isMajor = deg % 90 === 0;
          return (
            <line
              key={deg}
              x1="64"
              y1={isMajor ? "7" : "10"}
              x2="64"
              y2="14"
              stroke={isMajor ? accentColor : "rgba(242,239,233,0.22)"}
              strokeWidth={isMajor ? "1.5" : "1"}
              transform={`rotate(${deg} 64 64)`}
            />
          );
        })}

        {/* Rotating precision arc */}
        <g className={active ? "vault-rotor-active" : "vault-rotor-idle"}>
          <circle
            cx="64"
            cy="64"
            r="42"
            fill="none"
            stroke="rgba(242,239,233,0.1)"
            strokeWidth="1"
          />
          <path
            d="M 64 22 A 42 42 0 0 1 106 64"
            fill="none"
            stroke={accentColor}
            strokeWidth="1.75"
            strokeLinecap="butt"
          />
          <path
            d="M 64 106 A 42 42 0 0 1 22 64"
            fill="none"
            stroke={accentColor}
            strokeOpacity="0.4"
            strokeWidth="1.25"
            strokeLinecap="butt"
          />
        </g>

        {/* Inner vault chamber */}
        <rect
          x="46"
          y="46"
          width="36"
          height="36"
          rx="1"
          fill="#111113"
          stroke={accentColor}
          strokeOpacity="0.55"
          strokeWidth="1.25"
        />

        {/* Center state glyph */}
        {status === "BREACHED" ? (
          <path
            d="M56 56 L72 72 M72 56 L56 72"
            stroke="#e5484d"
            strokeWidth="1.75"
            strokeLinecap="square"
          />
        ) : status === "SETTLED" ? (
          <path
            d="M56 64.5 L61.5 70 L73 57.5"
            fill="none"
            stroke="#52c48a"
            strokeWidth="1.75"
            strokeLinecap="square"
          />
        ) : (
          <g>
            <circle cx="64" cy="64" r="7" fill="none" stroke={accentColor} strokeWidth="1.4" />
            <circle cx="64" cy="64" r="2" fill={accentColor} />
          </g>
        )}
      </svg>
    </div>
  );
}
