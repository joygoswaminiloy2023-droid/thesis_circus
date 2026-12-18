'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, BellRing, CheckCheck, MessageCircle, CornerDownRight, Eye, PartyPopper, ShieldAlert, Star } from 'lucide-react';
import { api } from '@/lib/api';
import { timeAgo } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import Protected from '@/components/Protected';
import Spinner from '@/components/Spinner';

const ICONS = { comment: MessageCircle, reply: CornerDownRight, rating: Star, view: Eye, welcome: PartyPopper, admin: ShieldAlert };

export default function NotificationsPage() {
  return <Protected><List /></Protected>;
}

function List() {
  const { setUnread } = useAuth();
  const [items, setItems] = useState(null);
  const [perm, setPerm] = useState('unsupported');
  useEffect(() => { if ('Notification' in window) setPerm(Notification.permission); }, []);
  const enableDesktop = async () => { setPerm(await Notification.requestPermission()); };

  useEffect(() => {
    api('/api/notifications').then((d) => { setItems(d.items); setUnread(d.unread); }).catch(() => setItems([]));
    const h = (e) => setItems((it) => ((it || []).some((x) => x.id === e.detail.id) ? it : [e.detail, ...(it || [])]));
    window.addEventListener('notif:new', h); // appears instantly, no refresh
    return () => window.removeEventListener('notif:new', h);
  }, [setUnread]);

  const readAll = async () => {
    await api('/api/notifications/read-all', { method: 'POST' });
    setItems((it) => it.map((n) => ({ ...n, read: true })));
    setUnread(0);
  };
  const open = (n) => {
    if (n.read) return;
    api(`/api/notifications/${n.id}/read`, { method: 'POST' }).catch(() => {});
    setItems((it) => it.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
    setUnread((u) => Math.max(0, u - 1));
  };

  return (
    <div className="container-x max-w-2xl py-10">
      <div className="flex items-end justify-between gap-4">
        <h1 className="page-title">Notifications</h1>
        {items?.some((n) => !n.read) && <button onClick={readAll} className="btn-ghost btn-sm"><CheckCheck size={15} /> Mark all read</button>}
      </div>
      {perm === 'default' && (
        <div className="card mt-5 flex flex-wrap items-center justify-between gap-3 bg-gold/40 p-4">
          <p className="text-sm font-semibold">Want a ping even when this tab is in the background?</p>
          <button onClick={enableDesktop} className="btn-primary btn-sm"><BellRing size={14} /> Turn on desktop alerts</button>
        </div>
      )}

      <div className="mt-6 space-y-2.5">
        {items === null && <div className="py-16 text-center"><Spinner /></div>}
        {items?.length === 0 && (
          <div className="card py-16 text-center">
            <Bell className="mx-auto animate-wiggle text-muted" size={30} />
            <p className="mt-3 font-display text-xl font-extrabold">All quiet. Suspiciously quiet.</p>
            <p className="mt-1 text-sm text-muted">Views, comments, ratings and replies to your work show up here instantly. Go share your link!</p>
          </div>
        )}
        {items?.map((n) => {
          const Icon = ICONS[n.type] || Bell;
          const body = (
            <div className={`card flex items-start gap-3 p-4 transition hover:-translate-y-0.5 ${n.read ? '' : 'border-primary bg-gold/25'}`}>
              <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-gold text-[#1c1612]"><Icon size={17} /></span>
              <div className="min-w-0 flex-1">
                <p className="prose-plain text-sm">{n.message}</p>
                <p className="mt-1 text-xs text-muted">{timeAgo(n.createdAt)}</p>
              </div>
              {!n.read && <span className="mt-2 h-3 w-3 shrink-0 rounded-full border-2 border-ink bg-primary" aria-label="Unread" />}
            </div>
          );
          return n.projectId ? <Link key={n.id} href={`/projects/${n.projectId}`} onClick={() => open(n)}>{body}</Link> : <div key={n.id} onClick={() => open(n)}>{body}</div>;
        })}
      </div>
    </div>
  );
}
