'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Shuffle } from 'lucide-react';
import { DEPT_FACTS } from '@/lib/funFacts';
import { useAuth } from '@/context/AuthContext';

const NAMES = Object.keys(DEPT_FACTS);
const TINTS = ['bg-gold', 'bg-teal text-white', 'bg-primary text-white', 'bg-blue text-white', 'bg-[#b05cff] text-white'];

export default function DeptCircus() {
  const { user } = useAuth();
  const [dept, setDept] = useState('CSE');
  const [n, setN] = useState(0);

  // open on the student's own department when we know it
  useEffect(() => { if (user?.dept && DEPT_FACTS[user.dept]) setDept(user.dept); }, [user?.dept]);

  const d = DEPT_FACTS[dept];
  const f = d.facts[n % d.facts.length];
  const tint = TINTS[NAMES.indexOf(dept) % TINTS.length];

  return (
    <section>
      <div className="mb-5">
        <h2 className="font-display text-3xl font-extrabold tracking-tight">One ring for every <span className="hl">department</span></h2>
        <p className="mt-1 font-hand text-xl text-muted">Pick your department. Learn something useless but true.</p>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Departments">
        {NAMES.map((name) => (
          <button key={name} role="tab" aria-selected={dept === name} onClick={() => { setDept(name); setN(0); }}
            className={`rounded-full border-2 border-ink px-3.5 py-1.5 text-sm font-bold shadow-pop-sm transition hover:-translate-y-0.5 ${dept === name ? 'bg-ink text-bg' : 'bg-surface hover:bg-gold/40'}`}>
            <span aria-hidden="true">{DEPT_FACTS[name].emoji}</span> {name}
          </button>
        ))}
      </div>

      <div className="card mt-5 grid overflow-hidden shadow-pop md:grid-cols-[200px_1fr]">
        <div className={`dots grid place-items-center border-b-2 border-ink py-8 md:border-b-0 md:border-r-2 ${tint}`}>
          <AnimatePresence mode="wait">
            <motion.span key={dept} initial={{ scale: 0.4, rotate: -25, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 14 }} className="select-none text-7xl" aria-hidden="true">
              {d.emoji}
            </motion.span>
          </AnimatePresence>
        </div>
        <div className="flex flex-col justify-between gap-4 p-6">
          <AnimatePresence mode="wait">
            <motion.div key={`${dept}-${n % d.facts.length}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              <p className="font-hand text-xl text-primary">Did you know? · {dept}</p>
              <p className="mt-1 font-display text-xl font-bold leading-snug sm:text-2xl">{f.fact}</p>
              <p className="mt-3 inline-block rotate-[-1deg] rounded-md border-2 border-ink bg-gold px-3 py-1 font-hand text-xl text-[#1c1612]">{f.quip}</p>
            </motion.div>
          </AnimatePresence>
          <button onClick={() => setN((v) => v + 1)} className="btn-ghost btn-sm self-start"><Shuffle size={14} /> Another fact</button>
        </div>
      </div>
    </section>
  );
}
