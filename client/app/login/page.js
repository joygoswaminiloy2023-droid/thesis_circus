'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import AuthShell from '@/components/AuthShell';
import PasswordField from '@/components/PasswordField';
import GoogleButton, { afterLogin } from '@/components/GoogleButton';
import Spinner from '@/components/Spinner';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const d = await api('/api/auth/login', { method: 'POST', body: { email, password } });
      login(d.token, d.user);
      toast.success(`Welcome back, ${d.user.name.split(' ')[0]}`);
      afterLogin(d.user, router);
    } catch (err) { toast.error(err.message); }
    setBusy(false);
  };

  return (
    <AuthShell title="Sign in" subtitle="Your thesis is waiting. So is the deadline."
      footer={<>New here? <Link href="/register" className="font-semibold text-primary hover:underline">Create an account</Link></>}>
      <GoogleButton />
      <div className="my-5 flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-line" /> or use email <span className="h-px flex-1 bg-line" /></div>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <PasswordField value={password} onChange={setPassword} autoComplete="current-password" />
        </div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner size={18} /> : 'Sign in'}</button>
      </form>
    </AuthShell>
  );
}
