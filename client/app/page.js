'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Plus } from 'lucide-react';
import { api } from '@/lib/api';
import { CONCEPT_CHIPS } from '@/lib/constants';
import { useAuth } from '@/context/AuthContext';
import ProjectCard from '@/components/ProjectCard';
import Spinner from '@/components/Spinner';
import Lottie from '@/components/Lottie';
import TopBanner from '@/components/TopBanner';
import DeptCircus from '@/components/DeptCircus';
import juggle from '@/lib/lottie/juggle.json';

const TICKER = ['Project is pain.', 'Study is pain.', 'Deadline is closer than it looks.', 'Publish it anyway.', 'Supervisor replied "see me".', 'Backups are a lifestyle.', 'Ctrl+S is a love language.'];

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [top, setTop] = useState(null);
  const [latest, setLatest] = useState(null);
  const [q, setQ] = useState('');

  useEffect(() => {
    if (!user) return;
    api('/api/projects/top?limit=10').then((d) => setTop(d.items)).catch(() => setTop([]));
    api('/api/projects?limit=6&sort=latest').then((d) => setLatest(d.items)).catch(() => setLatest([]));
  }, [user]);

  const go = (text) => router.push(`/projects?q=${encodeURIComponent(text)}`);

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="awning" />
        <div className="container-x grid items-center gap-10 py-12 lg:grid-cols-[1.25fr_1fr] lg:py-16">
          <div>
            <span className="sticker rotate-[-3deg]">UITS thesis &amp; project hub</span>
            <h1 className="mt-5 font-display text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
              Project is pain.<br />Study is pain.<br /><span className="hl">Publish it anyway.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted">
              Upload your thesis, collect stars, get feedback, and let juniors learn from what you survived.
            </p>

            {loading ? null : user ? (
              <>
                <form onSubmit={(e) => { e.preventDefault(); go(q); }} className="mt-8 flex max-w-xl gap-2">
                  <div className="relative flex-1">
                    <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                    <input className="input h-12 pl-11 text-base" placeholder="Try: IoT, AI/ML, web application, bridge design…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search by title, name or concept" />
                  </div>
                  <button className="btn-primary h-12 px-6">Search</button>
                </form>
                <div className="mt-4 flex max-w-xl flex-wrap items-center gap-2">
                  <span className="font-hand text-xl text-muted">Search by idea:</span>
                  {CONCEPT_CHIPS.map((c) => (
                    <button key={c.q} onClick={() => go(c.q)} className="rounded-full border-2 border-ink bg-surface px-3 py-1 text-xs font-bold shadow-pop-sm transition hover:-translate-y-0.5 hover:bg-gold/50">{c.label}</button>
                  ))}
                </div>
              </>
            ) : (
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/register" className="btn-primary px-6 py-3 text-base">Create your profile</Link>
                <Link href="/login" className="btn-ghost px-6 py-3 text-base">Sign in</Link>
              </div>
            )}
          </div>

          <div className="relative mx-auto hidden w-full max-w-sm lg:block">
            <div className="card relative overflow-hidden bg-gold shadow-pop-lg">
              <div className="dots absolute inset-0" aria-hidden="true" />
              <Lottie data={juggle} className="relative mx-auto h-72 w-72" label="A juggler keeping three balls in the air" />
              <p className="relative border-t-2 border-ink bg-surface px-4 py-3 text-center font-hand text-xl">That&apos;s you, juggling 3 deadlines</p>
            </div>
            <div className="ticket card absolute -bottom-6 -left-8 rotate-[-6deg] animate-floaty bg-surface p-3 text-sm" style={{ '--r': '-6deg' }} aria-hidden="true">
              <p className="font-display text-base font-extrabold">ADMIT ONE</p>
              <p className="text-xs text-muted">Thesis defence · non-refundable</p>
            </div>
          </div>
        </div>

        <div className="tape">
          <div className="tape-inner overflow-hidden py-2">
            <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-sm font-bold">
              {[...TICKER, ...TICKER, ...TICKER, ...TICKER].map((t, i) => <span key={i} className="flex items-center gap-10">{t}<span className="text-gold">✦</span></span>)}
            </div>
          </div>
        </div>
      </section>

      <div className="container-x space-y-20 py-14">
        {user && <TopBanner items={top} />}

        <DeptCircus />

        {user && (
          <section>
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-extrabold tracking-tight">Fresh from the <span className="hl">oven</span></h2>
                <p className="mt-1 font-hand text-xl text-muted">The latest submissions. Still warm, may contain bugs.</p>
              </div>
              <Link href="/projects" className="btn-ghost btn-sm shrink-0">See all</Link>
            </div>
            {latest === null ? <div className="py-12 text-center"><Spinner /></div> : latest.length === 0 ? (
              <div className="card py-12 text-center text-sm text-muted">No submissions yet. <Link href="/projects/new" className="font-bold text-primary hover:underline">Be the first to publish.</Link></div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{latest.map((p) => <ProjectCard key={p.id} p={p} />)}</div>
            )}
          </section>
        )}

        {!loading && !user && (
          <div className="grid gap-5 md:grid-cols-3">
            {[
              ['Share your work', 'Upload your thesis PDF, a demo video and links to your repo, website and LinkedIn.', 'bg-gold/40'],
              ['Get real feedback', 'Stars and comments from other students. You get a live alert for each one.', 'bg-teal/20'],
              ['Find what to build', 'Search past work by title, student, tag or idea (IoT, AI/ML, web apps) before you pick yours.', 'bg-primary/15'],
            ].map(([t, d, bg], i) => (
              <div key={t} className={`card p-6 ${bg} ${i === 1 ? 'md:rotate-[1deg]' : 'md:rotate-[-1deg]'}`}><h3 className="font-display text-xl font-extrabold">{t}</h3><p className="mt-2 text-sm text-muted">{d}</p></div>
            ))}
          </div>
        )}
      </div>

      {user && (
        <Link href="/projects/new" className="btn-primary fixed bottom-5 right-5 z-30 h-14 w-14 rounded-full p-0 sm:hidden" aria-label="Submit work"><Plus size={24} /></Link>
      )}
    </>
  );
}
