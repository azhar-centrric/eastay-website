import { useId, type SVGProps } from "react";

/** Full-color Instagram brand icon. */
export function InstagramIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  const gradId = useId();

  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} {...props}>
      <defs>
        <radialGradient id={gradId} cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="5%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect width="22" height="22" x="1" y="1" rx="6" fill={`url(#${gradId})`} />
      <rect width="13" height="13" x="5.5" y="5.5" rx="3.75" stroke="#fff" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="3.1" stroke="#fff" strokeWidth="1.8" />
      <circle cx="16" cy="8" r="1" fill="#fff" />
    </svg>
  );
}
