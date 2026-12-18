'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, LogOut, Menu, Plus, ShieldCheck, User, X, FolderOpen } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import ThemeToggle from './ThemeToggle';
import Avatar from './Avatar';
import Logo from './Logo';

const links = [
  { href: '/projects', label: 'Explore' },
  { href: '/projects?sort=top', label: 'Top rated' },
];

export default function Navbar() {
  const { user, loading, logout, unread } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [mobile, setMobile] = useState(false);
  const ref = useRef(null);

  useEffect(() => { setMenu(false); setMobile(false); }, [pathname]);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setMenu(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const doLogout = () => { logout(); router.push('/'); };

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-bg">
      <div className="container-x flex h-16 items-center gap-6">
        <Link href="/" className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight">
          <Logo /> Thesis Circus
        </Link>

        {user && (
          <nav className="ml-2 hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="rounded-lg border-2 border-transparent px-3 py-1.5 text-sm font-bold text-ink transition hover:border-ink hover:bg-gold/50">
                {l.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="ml-auto flex items-center gap-2">
          {user && (
            <Link href="/projects/new" className="btn-primary hidden sm:inline-flex">
              <Plus size={16} /> Submit work
            </Link>
          )}
          <ThemeToggle />

          {user && (
            <Link href="/notifications" aria-label="Notifications" className="relative grid h-10 w-10 place-items-center rounded-xl border-2 border-ink bg-surface shadow-pop-sm transition hover:-translate-y-0.5 hover:bg-gold/40 hover:shadow-pop">
              <Bell size={18} className={unread > 0 ? 'animate-wiggle origin-top' : ''} />
              {unread > 0 && (
                <span className="absolute -right-2 -top-2 grid h-5 min-w-[20px] place-items-center rounded-full border-2 border-ink bg-primary px-1 text-[11px] font-extrabold text-white">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </Link>
          )}

          {!loading && !user && (
            <>
              <Link href="/login" className="btn-ghost hidden sm:inline-flex">Sign in</Link>
              <Link href="/register" className="btn-primary">Join</Link>
            </>
          )}

          {user && (
            <div className="relative" ref={ref}>
              <button onClick={() => setMenu((m) => !m)} aria-label="Account menu" className="rounded-full transition hover:-translate-y-0.5 hover:rotate-3">
                <Avatar name={user.name} src={user.image} size={40} />
              </button>
              <AnimatePresence>
                {menu && (
                  <motion.div initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }} transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border-2 border-ink bg-surface p-1.5 shadow-pop">
                    <div className="px-3 py-2.5">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-muted">{user.dept ? `${user.dept} · Batch ${user.batch}` : user.email}</p>
                    </div>
                    <div className="my-1 h-0.5 bg-ink/15" />
                    <MenuLink href="/profile" icon={User}>My profile</MenuLink>
                    <MenuLink href={`/u/${user.id}`} icon={FolderOpen}>My public page</MenuLink>
                    {user.role === 'admin' && <MenuLink href="/admin" icon={ShieldCheck}>Admin panel</MenuLink>}
                    <button onClick={doLogout} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-red transition hover:bg-red/10">
                      <LogOut size={16} /> Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {user && (
            <button onClick={() => setMobile((m) => !m)} className="grid h-10 w-10 place-items-center rounded-xl border-2 border-ink bg-surface shadow-pop-sm md:hidden" aria-label="Menu">
              {mobile ? <X size={18} /> : <Menu size={18} />}
            </button>
          )}
        </div>
      </div>

      {user && mobile && (
        <div className="border-t-2 border-ink bg-bg px-4 py-3 md:hidden">
          <Link href="/projects" className="block rounded-lg px-3 py-2.5 text-sm font-bold">Explore</Link>
          <Link href="/projects?sort=top" className="block rounded-lg px-3 py-2.5 text-sm font-bold">Top rated</Link>
          <Link href="/projects/new" className="block rounded-lg px-3 py-2.5 text-sm font-extrabold text-primary">Submit work</Link>
        </div>
      )}
    </header>
  );
}

function MenuLink({ href, icon: Icon, children }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition hover:bg-gold/50">
      <Icon size={16} /> {children}
    </Link>
  );
}
