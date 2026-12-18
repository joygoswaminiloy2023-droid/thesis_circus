export default function Logo({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" strokeLinejoin="round" stroke="rgb(28 22 18)" strokeWidth="1.6">
      <path d="M16 3 L30 14 H2 Z" fill="rgb(222 50 32)" />
      <path d="M16 3 L11 14 H21 Z" fill="rgb(255 253 246)" />
      <rect x="5" y="14" width="22" height="14" rx="2" fill="rgb(61 90 254)" />
      <path d="M13 28 V21 a3 3 0 0 1 6 0 V28 Z" fill="rgb(255 199 44)" />
      <path d="M16 3 V0.8" />
      <path d="M16 1 L21 2.4 L16 3.6 Z" fill="rgb(255 199 44)" />
    </svg>
  );
}
