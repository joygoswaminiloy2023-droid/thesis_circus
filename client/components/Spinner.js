'use client';
import { useEffect, useState } from 'react';
import Lottie from './Lottie';
import dots from '@/lib/lottie/dots.json';
import { LOADING_LINES, pick } from '@/lib/funFacts';

// Small sizes (inside buttons) get a plain spinner. Page-level loaders get bouncing dots and a funny line.
export default function Spinner({ size = 28, quiet = false }) {
  const [line, setLine] = useState('');
  useEffect(() => { setLine(pick(LOADING_LINES)); }, []);

  if (size < 24) {
    return <span className="inline-block animate-spin rounded-full border-[3px] border-current/30 border-t-current" style={{ width: size, height: size }} role="status" aria-label="Loading" />;
  }
  return (
    <span className="inline-flex flex-col items-center gap-1" role="status" aria-label="Loading">
      <Lottie data={dots} className="h-14 w-28" />
      {!quiet && <span className="font-hand text-xl text-muted">{line}</span>}
    </span>
  );
}
