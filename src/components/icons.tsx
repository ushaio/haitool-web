type IconProps = {
  className?: string;
};

export function SparkGridIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none">
      <rect x="3" y="3" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M15.5 13.5v8m-4-4h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function RegexIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none">
      <path d="M4 7.5h8m-8 9h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M13 5l7 14m0-14-7 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function ClockIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none">
      <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 7.5v5l3 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function FlowchartIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none">
      <rect x="4" y="4" width="6" height="4" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="14" y="4" width="6" height="4" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="9" y="15" width="6" height="4" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7 8v3.5M17 8v3.5M7 11.5h10M12 11.5V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function ImageInfoIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none">
      <rect x="3" y="4" width="18" height="16" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8.25" cy="9" r="1.75" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="m6 17 4.25-4.25a1.5 1.5 0 0 1 2.12 0L14 14.38l1.13-1.13a1.5 1.5 0 0 1 2.12 0L19 15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowUpRightIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none">
      <path d="M7 17 17 7m-6 0h6v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CheckBadgeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none">
      <path
        d="m12 3 2.44 1.2 2.7.27 1.66 2.15 2.42 1.23-.56 2.65.56 2.65-2.42 1.23-1.66 2.15-2.7.27L12 21l-2.44-1.2-2.7-.27-1.66-2.15-2.42-1.23.56-2.65-.56-2.65 2.42-1.23 1.66-2.15 2.7-.27L12 3Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="m8.75 12.25 2.1 2.1 4.4-4.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function InfoHintIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none">
      <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 10.25v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="12" cy="7.25" r="1" fill="currentColor" />
    </svg>
  );
}
