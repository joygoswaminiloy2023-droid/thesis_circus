'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Eye, Star, Trophy } from 'lucide-react';
import { assetUrl } from '@/lib/api';
import { TOP_QUIPS } from '@/lib/funFacts';
import Avatar from './Avatar';
import Lottie from './Lottie';
import star from '@/lib/lottie/star.json';

// One solid colour per slide, like rotating ads in a marketplace
const BG = ['bg-primary', 'bg-blue', 'bg-teal', 'bg-[#b05cff]', 'bg-[#ff8a3d]'];

const variants = {
  enter: (d) => ({ x: d * 70, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (d) => ({ x: d * -70, opacity: 0 }),
};

export default function TopBanner({ items }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);
  const dragged = useRef(false);
  const n = items?.length || 0;

  const move = useCallback((d) => { setDir(d); setI((v) => (v + d + n) % n); }, [n]);
  const jump = (k) => { setDir(k > i ? 1 : -1); setI(k); };

  useEffect(() => {
    if (n < 2 || paused) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setInterval(() => move(1), 5500);
    return () => clearInterval(t);
  }, [n, paused, move, i]);

  const header = (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="flex items-center gap-2 font-display text-3xl font-extrabold tracking-tight"><Trophy className="text-primary" /> <span className="hl">Top 10 Hall of Fame</span></h2>
        <p className="mt-1 font-hand text-xl text-muted">Ranked by stars, weighted so one lucky vote does not win.</p>
      </div>
      <Link href="/projects?sort=top" className="btn-primary">View all</Link>
    </div>
  );

  if (!items) return <section>{header}<div className="card h-64 animate-pulse bg-line/50" /></section>;

  if (n === 0) {
    return (
      <section>
        {header}
        <div className="card flex flex-col items-center gap-2 bg-gold/30 px-6 py-10 text-center">
          <Lottie data={star} className="h-20 w-20" />
          <p className="font-display text-2xl font-extrabold">Nobody has rated anything yet.</p>
          <p className="max-w-md text-sm text-muted">The throne is empty. Open a project, give it stars and become a judge. Power corrupts, but only a little.</p>
          <Link href="/projects" className="btn-ghost btn-sm mt-2">Start judging</Link>
        </div>
      </section>
    );
  }

  const p = items[i];
  const cover = assetUrl(p.cover);

  return (
    <section onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} aria-roledescription="carousel" aria-label="Top rated projects">
      {header}
      <div className="relative">
        <div className="card relative overflow-hidden shadow-pop-lg">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div
              key={p.id} custom={dir} variants={variants} initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.28, ease: 'easeOut' }}
              drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.25}
              onDragStart={() => { dragged.current = true; }}
              onDragEnd={(_, { offset }) => { if (Math.abs(offset.x) > 80) move(offset.x < 0 ? 1 : -1); setTimeout(() => { dragged.current = false; }, 60); }}
            >
              <Link
                href={`/projects/${p.id}`}
                onClick={(e) => { if (dragged.current) e.preventDefault(); }}
                draggable={false}
                aria-label={`#${i + 1}: ${p.title} by ${p.authorName}`}
                className={`dots grid min-h-[300px] items-center gap-6 px-6 py-8 text-white sm:px-14 md:grid-cols-[1.25fr_1fr] md:gap-10 ${BG[i % BG.length]}`}
              >
                <div className="min-w-0">
                  <span className="sticker rotate-[-3deg]">#{i + 1} · Top rated</span>
                  <p className="mt-4 font-hand text-2xl leading-tight text-white/95">{TOP_QUIPS[i] || 'Certified crowd favourite.'}</p>
                  <h3 className="mt-2 line-clamp-2 font-display text-3xl font-extrabold leading-tight drop-shadow-[2px_2px_0_rgba(28,22,18,0.6)] sm:text-4xl">{p.title}</h3>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <span className="flex items-center gap-2 rounded-full border-2 border-ink bg-surface py-1 pl-1 pr-3 text-sm font-bold text-ink">
                      <Avatar name={p.authorName} src={p.authorImage} size={30} /> {p.authorName}
                    </span>
                    <span className="flex items-center gap-1.5 rounded-full border-2 border-ink bg-gold px-3 py-1 text-sm font-extrabold text-[#1c1612]">
                      <Star size={15} fill="currentColor" /> {p.ratingAvg.toFixed(1)} <span className="font-semibold opacity-70">({p.ratingCount})</span>
                    </span>
                    <span className="hidden items-center gap-1 text-sm font-semibold text-white/90 sm:flex"><Eye size={15} /> {p.views}</span>
                  </div>
                  <span className="btn-ghost mt-5 inline-flex">Open project →</span>
                </div>

                {/* Project image as a tilted polaroid, with the student's photo stuck on the corner */}
                <div className="relative mx-auto hidden w-full max-w-xs rotate-[3deg] md:block">
                  <div className="rounded-xl border-2 border-ink bg-surface p-2 shadow-pop-lg">
                    <div className={`aspect-[4/3] overflow-hidden rounded-lg border-2 border-ink ${cover ? 'bg-line' : 'stripes bg-gold'}`}>
                      {cover ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={cover} alt="" className="h-full w-full object-cover" draggable={false} />
                      ) : (
                        <span className="grid h-full place-items-center font-display text-8xl font-extrabold text-[#1c1612]/70">{p.type === 'thesis' ? 'T' : 'P'}</span>
                      )}
                    </div>
                    <p className="mt-2 truncate text-center font-hand text-xl text-ink">{p.authorDept} · Batch {p.authorBatch}</p>
                  </div>
                  <span className="absolute -bottom-4 -left-4 rotate-[-8deg]"><Avatar name={p.authorName} src={p.authorImage} size={64} className="shadow-pop-sm" /></span>
                </div>
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>

        {n > 1 && (
          <>
            <button onClick={() => move(-1)} aria-label="Previous slide" className="absolute left-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border-2 border-ink bg-surface text-ink shadow-pop-sm transition hover:bg-gold sm:-left-5"><ChevronLeft /></button>
            <button onClick={() => move(1)} aria-label="Next slide" className="absolute right-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border-2 border-ink bg-surface text-ink shadow-pop-sm transition hover:bg-gold sm:-right-5"><ChevronRight /></button>
          </>
        )}
      </div>

      {n > 1 && (
        <div className="mt-5 flex items-center justify-center gap-2" role="tablist" aria-label="Choose a slide">
          {items.map((it, k) => (
            <button key={it.id} role="tab" aria-selected={k === i} aria-label={`Show #${k + 1}`} onClick={() => jump(k)}
              className={`h-3 rounded-full border-2 border-ink transition-all ${k === i ? 'w-9 bg-primary' : 'w-3 bg-surface hover:bg-gold'}`} />
          ))}
        </div>
      )}
    </section>
  );
}
