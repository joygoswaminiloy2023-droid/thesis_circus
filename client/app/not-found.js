import Link from 'next/link';
import { GIFS } from '@/lib/media';

export const metadata = { title: 'Page not found | Thesis Circus' };

export default function NotFound() {
  return (
    <div className="container-x grid min-h-[65vh] place-items-center py-16 text-center">
      <div>
        <p className="font-display text-[110px] font-extrabold leading-none sm:text-[160px]"><span className="hl">404</span></p>
        {GIFS.notFound && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={GIFS.notFound} alt="" className="mx-auto mt-4 h-44 rounded-xl border-2 border-ink" />
        )}
        <p className="mt-4 font-display text-2xl font-extrabold">This page defended its thesis and left.</p>
        <p className="mt-2 font-hand text-2xl text-muted">No viva, no forwarding address.</p>
        <Link href="/" className="btn-primary mt-6">Back to the circus</Link>
      </div>
    </div>
  );
}
