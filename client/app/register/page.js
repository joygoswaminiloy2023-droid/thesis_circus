'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { DEPTS, PASSWORD_RULES } from '@/lib/constants';
import { useAuth } from '@/context/AuthContext';
import AuthShell from '@/components/AuthShell';
import PasswordField from '@/components/PasswordField';
import ImagePicker from '@/components/ImagePicker';
import GoogleButton from '@/components/GoogleButton';
import Spinner from '@/components/Spinner';

export default function RegisterPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [f, setF] = useState({ name: '', email: '', dept: '', batch: '', password: '' });
  const [image, setImage] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!PASSWORD_RULES.every((r) => r.test(f.password))) return toast.error('Your password does not meet all the rules yet.');
    setBusy(true);
    try {
      const form = new FormData();
      Object.entries(f).forEach(([k, v]) => form.append(k, v));
      if (image) form.append('image', image);
      const d = await api('/api/auth/register', { method: 'POST', form });
      login(d.token, d.user);
      toast.success('Account created. Welcome to the circus.');
      router.replace('/');
    } catch (err) { toast.error(err.message); }
    setBusy(false);
  };

  return (
    <AuthShell title="Join the circus" subtitle="Create your student profile. You need it before you can post anything."
      footer={<>Already registered? <Link href="/login" className="font-semibold text-primary hover:underline">Sign in</Link></>}>
      <GoogleButton />
      <div className="my-5 flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-line" /> or sign up with email <span className="h-px flex-1 bg-line" /></div>
      <form onSubmit={submit} className="space-y-4">
        <ImagePicker name={f.name} file={image} onChange={setImage} onRemove={() => setImage(null)} />
        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input id="name" className="input" value={f.name} onChange={set('name')} autoComplete="name" required minLength={2} maxLength={60} />
        </div>
        <div>
          <label className="label" htmlFor="email">University email</label>
          <input id="email" type="email" className="input" value={f.email} onChange={set('email')} autoComplete="email" required />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="dept">Department</label>
            <select id="dept" className="input" value={f.dept} onChange={set('dept')} required>
              <option value="" disabled>Choose</option>
              {DEPTS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="batch">Batch</label>
            <input id="batch" className="input" placeholder="e.g. 58" value={f.batch} onChange={set('batch')} required maxLength={20} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <PasswordField value={f.password} onChange={(v) => setF((s) => ({ ...s, password: v }))} showRules autoComplete="new-password" />
        </div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner size={18} /> : 'Create account'}</button>
      </form>
    </AuthShell>
  );
}
