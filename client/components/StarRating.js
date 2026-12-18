'use client';
import { useState } from 'react';
import { Star } from 'lucide-react';

export default function StarRating({ value = 0, onChange, size = 20, readOnly = false }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="inline-flex items-center gap-0.5" onMouseLeave={() => setHover(0)} role={readOnly ? 'img' : 'radiogroup'} aria-label={`Rating ${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((s) => {
        const fill = Math.max(0, Math.min(1, shown - (s - 1)));
        const star = (
          <span className="relative block" style={{ width: size, height: size }}>
            <Star size={size} className="absolute inset-0 text-line" fill="currentColor" strokeWidth={0} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star size={size} className="text-gold" fill="currentColor" strokeWidth={0} />
            </span>
          </span>
        );
        return readOnly ? (
          <span key={s}>{star}</span>
        ) : (
          <button key={s} type="button" onMouseEnter={() => setHover(s)} onClick={() => onChange?.(s)}
            className="rounded p-0.5 transition-transform hover:scale-125" aria-label={`${s} star${s > 1 ? 's' : ''}`}>
            {star}
          </button>
        );
      })}
    </div>
  );
}
