'use client';
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Spinner from './Spinner';

// Client-side gate. The real protection is on the server; this just routes people sensibly.
export default function Protected({ children, admin = false, needProfile = false }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (admin && user.role !== 'admin') router.replace('/');
    else if (needProfile && !user.profileComplete) router.replace('/profile');
  }, [user, loading, admin, needProfile, router, pathname]);

  const ok = user && (!admin || user.role === 'admin') && (!needProfile || user.profileComplete);
  if (loading || !ok) return <div className="grid min-h-[60vh] place-items-center"><Spinner /></div>;
  return children;
}
