'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { CornerDownRight, SendHorizonal, Trash2, SmilePlus } from 'lucide-react';
import { api } from '@/lib/api';
import { REACTIONS } from '@/lib/constants';
import { timeAgo } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import Avatar from './Avatar';
import Spinner from './Spinner';

export default function CommentSection({ projectId, ownerId }) {
  const { user } = useAuth();
  const [items, setItems] = useState(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const isOwner = user?.id === ownerId;

  const load = useCallback(() => api(`/api/comments/project/${projectId}`).then((d) => setItems(d.items)).catch(() => setItems([])), [projectId]);
  useEffect(() => { load(); }, [load]);

  // refresh live when a notification about this project arrives
  useEffect(() => {
    const h = (e) => e.detail?.projectId === projectId && load();
    window.addEventListener('notif:new', h);
    return () => window.removeEventListener('notif:new', h);
  }, [projectId, load]);

  const post = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    try {
      const d = await api(`/api/comments/project/${projectId}`, { method: 'POST', body: { text } });
      setItems((it) => [d.comment, ...(it || [])]);
      setText('');
    } catch (err) { toast.error(err.message); }
    setBusy(false);
  };

  const remove = async (id) => {
    if (!confirm('Delete this comment?')) return;
    try {
      await api(`/api/comments/${id}`, { method: 'DELETE' });
      setItems((it) => it.filter((c) => c.id !== id));
    } catch (err) { toast.error(err.message); }
  };

  const onReplied = (c) => setItems((it) => it.map((x) => (x.id === c.id ? c : x)));

  return (
    <section>
      <h2 className="font-display text-2xl font-bold">Comments {items ? `(${items.length})` : ''}</h2>

      <form onSubmit={post} className="card mt-4 flex items-start gap-3 p-3">
        <Avatar name={user?.name} src={user?.image} size={36} />
        <textarea className="input min-h-[44px] resize-y border-0 bg-transparent px-1 focus:ring-0" rows={2} maxLength={1000}
          placeholder={isOwner ? 'Add an update for your readers...' : 'Say something useful (or kind)...'} value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn-primary h-10 shrink-0" disabled={busy || !text.trim()} aria-label="Post comment"><SendHorizonal size={16} /> Post</button>
      </form>

      <div className="mt-5 space-y-4">
        {items === null && <div className="py-6 text-center"><Spinner /></div>}
        {items?.length === 0 && <p className="py-6 text-center text-sm text-muted">No comments yet. Be the first to say something.</p>}
        {items?.map((c) => (
          <Comment key={c.id} c={c} isOwner={isOwner} canDelete={c.userId === user?.id || isOwner || user?.role === 'admin'} onDelete={remove} onReplied={onReplied} />
        ))}
      </div>
    </section>
  );
}

function Comment({ c, isOwner, canDelete, onDelete, onReplied }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(c.reply?.text || '');
  const [reaction, setReaction] = useState(c.reply?.reaction || null);
  const [busy, setBusy] = useState(false);

  const send = async () => {
    if (!text.trim() && !reaction) return toast.error('Write a reply or pick a reaction.');
    setBusy(true);
    try {
      const d = await api(`/api/comments/${c.id}/reply`, { method: 'POST', body: { text, reaction } });
      onReplied(d.comment);
      setOpen(false);
      toast.success('Reply sent');
    } catch (err) { toast.error(err.message); }
    setBusy(false);
  };

  return (
    <article className="card p-4">
      <div className="flex items-start gap-3">
        <Link href={`/u/${c.userId}`}><Avatar name={c.userName} src={c.userImage} size={36} /></Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2">
            <Link href={`/u/${c.userId}`} className="text-sm font-semibold hover:text-primary">{c.userName}</Link>
            <span className="text-xs text-muted">{timeAgo(c.createdAt)}</span>
          </div>
          <p className="prose-plain mt-1 text-sm">{c.text}</p>

          {c.reply && !open && (
            <div className="mt-3 flex gap-2 rounded-xl bg-primary/8 p-3" style={{ background: 'rgb(var(--primary) / 0.08)' }}>
              <CornerDownRight size={16} className="mt-0.5 shrink-0 text-primary" />
              <div className="min-w-0 text-sm">
                <p className="text-xs font-semibold text-primary">Owner replied {timeAgo(c.reply.at)}</p>
                {c.reply.reaction && <span className="mr-1.5 text-lg">{c.reply.reaction}</span>}
                {c.reply.text && <span className="prose-plain">{c.reply.text}</span>}
              </div>
            </div>
          )}

          {isOwner && !open && (
            <button onClick={() => setOpen(true)} className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
              <SmilePlus size={14} /> {c.reply ? 'Edit reply' : 'Reply or react'}
            </button>
          )}

          {open && (
            <div className="mt-3 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {REACTIONS.map((r) => (
                  <button key={r} type="button" onClick={() => setReaction(reaction === r ? null : r)} aria-pressed={reaction === r}
                    className={`grid h-9 w-9 place-items-center rounded-full border text-lg transition hover:scale-110 ${reaction === r ? 'border-primary bg-primary/15' : 'border-line'}`}>{r}</button>
                ))}
              </div>
              <textarea className="input" rows={2} maxLength={600} placeholder="Write a reply (optional if you pick a reaction)" value={text} onChange={(e) => setText(e.target.value)} />
              <div className="flex gap-2">
                <button onClick={send} disabled={busy} className="btn-primary btn-sm">Send reply</button>
                <button onClick={() => setOpen(false)} className="btn-ghost btn-sm">Cancel</button>
              </div>
            </div>
          )}
        </div>
        {canDelete && (
          <button onClick={() => onDelete(c.id)} aria-label="Delete comment" className="rounded-lg p-1.5 text-muted transition hover:bg-red/10 hover:text-red"><Trash2 size={15} /></button>
        )}
      </div>
    </article>
  );
}
