'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { AlertTriangle } from 'lucide-react';
import { api } from '@/lib/api';
import { DEPTS } from '@/lib/constants';
import { useAuth } from '@/context/AuthContext';
import Protected from '@/components/Protected';
import ImagePicker from '@/components/ImagePicker';
import Spinner from '@/components/Spinner';

export default function ProfilePage() {
  return <Protected><ProfileForm /></Protected>;
}

function ProfileForm() {
  const { user, setUser } = useAuth();
  const router = useRouter();
  const [f, setF] = useState({ name: '', dept: '', batch: '', bio: '', linkedin: '', github: '', website: '' });
  const [image, setImage] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [busy, setBusy] = useState(false);
  const setup = !user.profileComplete;

  useEffect(() => {
    setF({ name: user.name, dept: user.dept, batch: user.batch, bio: user.bio, linkedin: user.linkedin, github: user.github, website: user.website });
  }, [user]);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const form = new FormData();
      Object.entries(f).forEach(([k, v]) => form.append(k, v ?? ''));
      if (image) form.append('image', image);
      if (removeImage && !image) form.append('removeImage', 'true');
      const d = await api('/api/auth/me', { method: 'PUT', form });
      setUser(d.user);
      setImage(null); setRemoveImage(false);
      toast.success(setup ? 'Profile complete. You can submit work now.' : 'Profile saved');
      if (setup) router.push('/projects/new');
    } catch (err) { toast.error(err.message); }
    setBusy(false);
  };

  return (
    <div className="container-x max-w-2xl py-10">
      <h1 className="page-title">{setup ? 'Finish your profile' : 'Your profile'}</h1>
      <p className="mt-1.5 text-muted">Your name, department and batch appear on everything you share.</p>

      {setup && (
        <div className="mt-5 flex gap-3 rounded-2xl border border-gold/60 bg-gold/10 p-4 text-sm">
          <AlertTriangle className="mt-0.5 shrink-0 text-gold" size={18} />
          <p>You must set your name, department and batch before you can upload, rate or comment.</p>
        </div>
      )}
      {user.restrictedUntil && (
        <div className="mt-5 rounded-2xl border border-red/40 bg-red/10 p-4 text-sm text-red">
          Your account is restricted until {new Date(user.restrictedUntil).toDateString()}. You can browse but not post.
        </div>
      )}

      <form onSubmit={submit} className="card mt-6 space-y-5 p-6">
        <ImagePicker name={f.name} current={removeImage ? null : user.image} file={image} onChange={(file) => { setImage(file); setRemoveImage(false); }} onRemove={() => { setImage(null); setRemoveImage(true); }} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="name">Full name</label>
            <input id="name" className="input" value={f.name} onChange={set('name')} required minLength={2} maxLength={60} />
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input opacity-70" value={user.email} disabled />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="dept">Department</label>
              <select id="dept" className="input" value={f.dept} onChange={set('dept')} required>
                <option value="" disabled>Choose</option>
                {DEPTS.map((d) => <option key={d}>{d}</option>)}
                {f.dept && !DEPTS.includes(f.dept) && <option>{f.dept}</option>}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="batch">Batch</label>
              <input id="batch" className="input" value={f.batch} onChange={set('batch')} required maxLength={20} />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="bio">Short bio <span className="font-normal text-muted">(optional)</span></label>
            <textarea id="bio" className="input" rows={2} maxLength={300} value={f.bio} onChange={set('bio')} />
          </div>
        </div>

        <div className="space-y-4 border-t border-line pt-5">
          <h2 className="font-display text-lg font-bold">Links you want to share</h2>
          {[['linkedin', 'LinkedIn profile'], ['github', 'GitHub profile'], ['website', 'Portfolio or website']].map(([k, label]) => (
            <div key={k}>
              <label className="label" htmlFor={k}>{label}</label>
              <input id={k} type="url" className="input" placeholder="https://" value={f[k]} onChange={set(k)} />
            </div>
          ))}
        </div>
        <button className="btn-primary" disabled={busy}>{busy ? <Spinner size={18} /> : 'Save profile'}</button>
      </form>
    </div>
  );
}
