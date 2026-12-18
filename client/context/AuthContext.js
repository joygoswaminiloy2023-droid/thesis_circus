'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { MessageCircle, Reply, Star, Eye, PartyPopper, Megaphone } from 'lucide-react';
import { api, API, getToken, setToken } from '@/lib/api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

const ICON = { comment: <MessageCircle size={16} />, reply: <Reply size={16} />, rating: <Star size={16} />, view: <Eye size={16} />, welcome: <PartyPopper size={16} />, admin: <Megaphone size={16} /> };
const POLL_MS = 20000;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unread, setUnread] = useState(0);
  const socketRef = useRef(null);
  const seen = useRef(new Set()); // ids already shown, so the socket and the poller never double-announce

  const login = useCallback((token, u) => { setToken(token); setUser(u); }, []);
  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setUnread(0);
    seen.current = new Set();
    socketRef.current?.disconnect();
    socketRef.current = null;
  }, []);

  useEffect(() => {
    if (!getToken()) { setLoading(false); return; }
    api('/api/auth/me')
      .then((d) => setUser(d.user))
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const h = (e) => { logout(); if (e.detail?.message) toast.error(e.detail.message); };
    window.addEventListener('auth:logout', h);
    return () => window.removeEventListener('auth:logout', h);
  }, [logout]);

  // Real-time notifications.
  // 1) a socket gives instant delivery, 2) a light poll catches anything missed (blocked websockets, sleeping server, reconnects).
  useEffect(() => {
    if (!user?.id) return undefined;
    let stopped = false;

    const announce = (n) => {
      if (seen.current.has(n.id)) return;
      seen.current.add(n.id);
      setUnread((u) => u + 1);
      window.dispatchEvent(new CustomEvent('notif:new', { detail: n }));
      toast(n.message, { icon: ICON[n.type] || <Megaphone size={16} />, duration: 6000 });
      try {
        if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
          new Notification('Thesis Circus', { body: n.message, tag: n.id });
        }
      } catch { /* desktop alerts are optional */ }
    };

    // first load: remember what already exists (no toasts), take the true unread count
    const prime = api('/api/notifications?limit=50')
      .then((d) => { d.items.forEach((n) => seen.current.add(n.id)); if (!stopped) setUnread(d.unread); })
      .catch(() => {});

    const poll = () => api('/api/notifications?limit=15').then((d) => {
      if (stopped) return;
      d.items.filter((n) => !n.read && !seen.current.has(n.id)).reverse().forEach(announce);
      setUnread(d.unread);
    }).catch(() => {});

    const s = API ? io(API, { auth: { token: getToken() }, reconnection: true, reconnectionDelay: 1000, reconnectionDelayMax: 8000 }) : null;
    socketRef.current = s;
    s?.on('notification', announce);
    s?.on('connect', () => { prime.then(poll); }); // also runs after every reconnect, catching anything missed
    s?.on('connect_error', (e) => console.warn('[notifications] socket not connected, falling back to polling:', e.message));

    const timer = setInterval(poll, POLL_MS);
    const onVisible = () => { if (!document.hidden) poll(); };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      s?.disconnect();
    };
  }, [user?.id]);

  return (
    <Ctx.Provider value={{ user, setUser, loading, login, logout, unread, setUnread }}>
      {children}
    </Ctx.Provider>
  );
}
