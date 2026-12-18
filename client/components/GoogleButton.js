'use client';
import { GoogleLogin } from '@react-oauth/google';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from 'next-themes';

export function afterLogin(user, router) {
  const next = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('next') : null;
  if (!user.profileComplete) router.replace('/profile');
  else router.replace(next && next.startsWith('/') ? next : '/');
}

export default function GoogleButton() {
  const { login } = useAuth();
  const router = useRouter();
  const { resolvedTheme } = useTheme();
  if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) {
    return <p className="rounded-xl border border-dashed border-line p-3 text-center text-xs text-muted">Add NEXT_PUBLIC_GOOGLE_CLIENT_ID to enable Google sign-in.</p>;
  }
  return (
    <div className="flex justify-center">
      <GoogleLogin
        theme={resolvedTheme === 'dark' ? 'filled_black' : 'outline'} size="large" shape="pill" text="continue_with" width="320"
        onSuccess={async (cred) => {
          try {
            const d = await api('/api/auth/google', { method: 'POST', body: { credential: cred.credential } });
            login(d.token, d.user);
            toast.success(d.user.profileComplete ? `Welcome back, ${d.user.name.split(' ')[0]}` : 'Almost there. Finish your profile.');
            afterLogin(d.user, router);
          } catch (e) { toast.error(e.message); }
        }}
        onError={() => toast.error('Google sign-in was cancelled or failed.')}
      />
    </div>
  );
}
