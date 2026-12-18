import { assetUrl } from '@/lib/api';
import { initials } from '@/lib/utils';

export default function Avatar({ name, src, size = 36, className = '' }) {
  const url = assetUrl(src);
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt={name || 'avatar'} width={size} height={size} referrerPolicy="no-referrer"
      className={`shrink-0 rounded-full border-2 border-ink object-cover ${className}`} style={{ width: size, height: size }} />
  ) : (
    <span className={`grid shrink-0 place-items-center rounded-full border-2 border-ink bg-gold font-display font-extrabold text-[#1c1612] ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {initials(name)}
    </span>
  );
}
