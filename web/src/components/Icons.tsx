import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

/** Bespoke Breach402 architectural vault mark */
export function VaultMark(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="1.5" />
      <rect x="7.5" y="7.5" width="9" height="9" />
      <path d="M12 3v4.5M12 16.5V21M3 12h4.5M16.5 12H21" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function CopyIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" {...props}>
      <rect x="5.5" y="5.5" width="8" height="8" rx="1" />
      <path d="M10.5 5.5V3.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" />
    </svg>
  );
}

export function CopiedIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" strokeLinecap="square" />
    </svg>
  );
}

export function ExternalIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" {...props}>
      <path d="M6.5 3.5H3.5v9h9v-3" />
      <path d="M9.5 2.5h4v4M13.5 2.5l-6 6" />
    </svg>
  );
}

export function RunIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" {...props}>
      <path d="M4.5 3.2 12.5 8l-8 4.8V3.2Z" />
    </svg>
  );
}

export function SendIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" {...props}>
      <path d="M2.5 8h10.5M8.5 3.5 13 8l-4.5 4.5" strokeLinecap="square" />
    </svg>
  );
}

export function SettleIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" {...props}>
      <path d="M2 5.5h12M2 10.5h12M4.5 2.5l-2.5 3 2.5 3M11.5 7.5l2.5 3-2.5 3" />
    </svg>
  );
}

export function SpinnerIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <circle cx="8" cy="8" r="5.5" strokeOpacity="0.25" />
      <path d="M13.5 8A5.5 5.5 0 0 0 8 2.5" strokeLinecap="square" />
    </svg>
  );
}

export function AlertIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" {...props}>
      <path d="M8 2.2 14 13H2L8 2.2Z" />
      <path d="M8 6.2v3.3M8 11.2v.4" strokeLinecap="square" />
    </svg>
  );
}
