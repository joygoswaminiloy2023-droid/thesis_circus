'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import toast from 'react-hot-toast';
import { MessageSquareHeart, Send, Heart, Smile, Meh, Frown, Bug, PartyPopper, LockKeyhole } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { confetti } from '@/lib/confetti';
import { GIFS } from '@/lib/media';
import Modal from './Modal';
import Spinner from './Spinner';
import { OPEN_FEEDBACK } from './Footer';

const MOODS = [{ value: 'love', label: 'Love it', Icon: Heart }, { value: 'nice', label: 'Nice', Icon: Smile }, { value: 'meh', label: 'Meh', Icon: Meh }, { value: 'annoyed', label: 'Annoyed', Icon: Frown }, { value: 'bug', label: 'Found a bug', Icon: Bug }];

// Floating button + modal. Feedback is saved in MongoDB and displayed in the admin panel.
export default function FeedbackButton() {
  const { user } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ mood: 'nice', message: '', website: '' });

  useEffect(() => {
    const h = () => { setDone(false); setOpen(true); };
    window.addEventListener(OPEN_FEEDBACK, h);
    return () => window.removeEventListener(OPEN_FEEDBACK, h);
  }, []);

  const send = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/api/feedback', { method: 'POST', body: { ...f, page: pathname } });
      setDone(true);
      setF((s) => ({ ...s, message: '' }));
      confetti({ y: 0.6, count: 70 });
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };

  return (
    <>
      <button onClick={() => { setDone(false); setOpen(true); }} aria-label="Send feedback"
        className="fixed bottom-5 left-4 z-30 hidden items-center gap-2 rounded-full border-2 border-ink bg-gold px-4 py-2 font-hand text-xl font-bold text-[#28233a] shadow-pop transition hover:-translate-y-1 hover:rotate-[-2deg] active:translate-y-0.5 active:shadow-none sm:flex">
        <MessageSquareHeart size={18} /> Feedback
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title={done ? 'Thank you!' : 'Tell Joy what you think'}>
        {done ? (
          <div className="py-4 text-center">
            {GIFS.celebrate
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={GIFS.celebrate} alt="" className="mx-auto h-40 rounded-xl border-2 border-ink" />
              : <PartyPopper size={48} className="mx-auto text-primary" aria-hidden="true" />}
            <p className="mt-3 font-display text-xl font-extrabold">Feedback saved successfully!</p>
            <p className="mt-1 text-sm text-muted">Your feedback is now available in the admin panel. Thanks for helping make Thesis Circus better!</p>
            <button onClick={() => setOpen(false)} className="btn-primary mt-5">Back to the circus</button>
          </div>
        ) : (
          !user ? (
            <div className="py-5 text-center"><LockKeyhole size={34} className="mx-auto text-primary" /><p className="mt-3 font-display text-xl font-extrabold">Sign in to send feedback</p><p className="mt-1 text-sm text-muted">We automatically attach your account name and email. No extra typing.</p><a href="/login" className="btn-primary mt-5">Sign in</a></div>
          ) : <form onSubmit={send} className="space-y-4">
            <p className="text-sm text-muted">Bugs, ideas, compliments, complaints. Your account details are attached automatically.</p>
            <div className="rounded-2xl border border-line bg-bg/70 px-4 py-3 text-sm"><p className="font-bold">Sending as {user.name}</p><p className="text-muted">{user.email}</p></div>
            <div>
              <span className="label">How are you feeling about the site?</span>
              <div className="flex flex-wrap gap-2">
                {MOODS.map(({ value, label, Icon }) => (
                  <button key={value} type="button" onClick={() => setF((s) => ({ ...s, mood: value }))} aria-pressed={f.mood === value} title={label} aria-label={label}
                    className={`rounded-xl border-2 border-ink p-2.5 transition hover:-translate-y-0.5 ${f.mood === value ? 'bg-gold shadow-pop-sm' : 'bg-surface'}`}><Icon size={20} /></button>
                ))}
              </div>
            </div>
            {/* honeypot: hidden from people, bots fill it in */}
            <input tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" value={f.website} onChange={(e) => setF((s) => ({ ...s, website: e.target.value }))} />
            <div>
              <label className="label" htmlFor="fb-msg">Your message</label>
              <textarea id="fb-msg" className="input min-h-[110px]" required minLength={5} maxLength={2000} value={f.message} onChange={(e) => setF((s) => ({ ...s, message: e.target.value }))} placeholder="Something feels wrong? Tell us. (If it works, tell us too.)" />
            </div>
            <button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner size={18} /> : <><Send size={15} /> Submit feedback</>}</button>
          </form>
        )}
      </Modal>
    </>
  );
}
