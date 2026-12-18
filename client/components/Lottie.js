'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

// lottie-web touches `document` on import, so it is only loaded in the browser
const Player = dynamic(() => import('lottie-react'), { ssr: false, loading: () => null });

export default function Lottie({ data, className = '', loop = true, label }) {
  const [still, setStill] = useState(false);
  useEffect(() => { setStill(!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches); }, []);
  return (
    <div className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <Player animationData={data} loop={loop} autoplay={!still} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}
