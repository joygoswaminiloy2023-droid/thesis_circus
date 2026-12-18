'use client';
import { useEffect, useState } from 'react';
import { Mail } from 'lucide-react';
import { FOOTER_LINES, pick } from '@/lib/funFacts';
import Logo from './Logo';
import Link from 'next/link';

export const OPEN_FEEDBACK = 'tc:open-feedback';

export default function Footer() {
  const [line, setLine] = useState(FOOTER_LINES[0]);
  useEffect(() => { setLine(pick(FOOTER_LINES)); }, []);

  return (
    <footer className="mt-24 border-t-2 border-ink bg-surface">
      <div className="tape"><div className="tape-inner py-1.5 text-center font-hand text-lg tracking-wide">Please keep arms, legs and thesis drafts inside the ride at all times 🎢</div></div>
      <div className="container-x grid gap-8 py-10 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <p className="flex items-center gap-2 font-display text-xl font-extrabold"><Logo size={28} /> Thesis Circus</p>
          <p className="mt-2 max-w-xs text-sm text-muted">Made for students who survived the semester. Barely.</p>
        </div>

        <div className="space-y-3 text-sm">
          <p>
            <span className="text-muted">Developed by </span>
            <span className="hl font-display text-base font-extrabold"><Link href="https://github.com/joygoswami">Joy Goswami Niloy</Link></span>
          </p>
          <p className="text-muted">
            Tested by <span className="font-bold text-ink"><Link href="https://github.com/mumtahina">Mumtahina Maria</Link></span> 🕵️‍♀️ <br />
            <span className="font-hand text-lg leading-snug text-ink">If anything feels wrong, it&apos;s Maria&apos;s testing issue. 😌</span>
          </p>

            <p className="text-muted">
            Idea By <span className="font-bold text-ink"><Link href="https://github.com/helaluddin">Helal Uddin Patwary</Link></span> 🕵️‍♀️ <br />
            <span className="font-hand text-lg leading-snug text-ink">If anything feels wrong, it&apos;s Maria&apos;s testing issue. 😌</span>
          </p>
        </div>

        <div className="space-y-3 text-sm">
          <p className="font-bold">Found a bug, or just love it?</p>
          <button onClick={() => window.dispatchEvent(new Event(OPEN_FEEDBACK))} className="btn-primary btn-sm"><Mail size={14} /> Send feedback to Joy</button>
          <p className="font-hand text-lg text-muted">{line}</p>
        </div>
      </div>
      <div className="border-t-2 border-dashed border-ink/30 py-4 text-center text-xs text-muted">© {new Date().getFullYear()} Thesis Circus · Developed by Joy Goswami Niloy</div>
    </footer>
  );
}
