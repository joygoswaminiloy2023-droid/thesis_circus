'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Download, ExternalLink, Eye, FileText, Github, Globe, Linkedin, Pencil, PlayCircle, Trash2, User2 } from 'lucide-react';
import { api, assetUrl, youtubeEmbed } from '@/lib/api';
import { fmtDate } from '@/lib/utils';
import { confetti } from '@/lib/confetti';
import { useAuth } from '@/context/AuthContext';
import Protected from '@/components/Protected';
import StarRating from '@/components/StarRating';
import CommentSection from '@/components/CommentSection';
import Avatar from '@/components/Avatar';
import Spinner from '@/components/Spinner';

export default function ProjectPage() {
  return <Protected><Detail /></Protected>;
}

function LinkBtn({ href, icon: Icon, children }) {
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="btn-ghost btn-sm"><Icon size={15} /> {children} <ExternalLink size={12} className="opacity-50" /></a>
  );
}

function Detail() {
  const { id } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const [p, setP] = useState(null);
  const [tab, setTab] = useState('paper');
  const [error, setError] = useState(null);

  const counted = useRef(null);

  useEffect(() => {
    api(`/api/projects/${id}`).then((d) => {
      setP(d.project);
      setTab(d.project.pdf ? 'paper' : 'video');
      // Count the view once per visit. The server also guarantees one person = one view,
      // and never counts the owner, so a double call (dev mode, refresh) cannot inflate the number.
      if (counted.current !== id) {
        counted.current = id;
        api(`/api/projects/${id}/view`, { method: 'POST' })
          .then((v) => setP((x) => (x ? { ...x, views: v.views } : x)))
          .catch(() => {});
      }
    }).catch((e) => setError(e.message));
  }, [id]);

  const rate = async (value) => {
    try {
      const d = await api(`/api/projects/${id}/rate`, { method: 'POST', body: { value } });
      setP((x) => ({ ...x, ...d }));
      toast.success(value >= 4 ? `${value} stars! The author will cry happy tears.` : `You rated this ${value} star${value > 1 ? 's' : ''}`);
      if (value >= 4) confetti({ y: 0.35 });
    } catch (e) {
      toast.error(e.message);
      if (e.code === 'PROFILE_INCOMPLETE') router.push('/profile');
    }
  };

  const remove = async () => {
    if (!confirm('Delete this permanently, including its ratings and comments?')) return;
    try {
      await api(`/api/projects/${id}`, { method: 'DELETE' });
      toast.success('Deleted');
      router.replace(user.role === 'admin' && p.authorId !== user.id ? '/admin' : '/projects');
    } catch (e) { toast.error(e.message); }
  };

  if (error) return <div className="container-x py-24 text-center"><p className="font-display text-2xl font-bold">{error}</p><Link href="/projects" className="btn-primary mt-5">Back to explore</Link></div>;
  if (!p) return <div className="grid min-h-[60vh] place-items-center"><Spinner /></div>;

  const isOwner = p.authorId === user.id;
  const embed = p.links?.video ? youtubeEmbed(p.links.video) : null;
  const hasVideo = p.videoFile || p.links?.video;
  const tabs = [p.pdf && ['paper', 'Paper'], hasVideo && ['video', 'Video']].filter(Boolean);

  return (
    <div className="container-x py-10">
      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge bg-primary text-white">{p.type === 'thesis' ? 'Thesis paper' : 'Project'}</span>
            {p.tags?.map((t) => <span key={t} className="badge bg-surface text-ink">{t}</span>)}
          </div>
          <h1 className="page-title mt-3 !leading-tight">{p.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
            <span>Published {fmtDate(p.createdAt)}</span>
            <span className="flex items-center gap-1"><Eye size={14} /> {p.views} views</span>
            {p.supervisor && <span className="flex items-center gap-1"><User2 size={14} /> Supervisor: {p.supervisor}</span>}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <LinkBtn href={p.links?.live} icon={Globe}>Visit website</LinkBtn>
            <LinkBtn href={p.links?.github} icon={Github}>GitHub</LinkBtn>
            <LinkBtn href={p.links?.linkedin} icon={Linkedin}>LinkedIn post</LinkBtn>
          </div>

          <div className="card prose-plain mt-8 p-6 text-[15px]">{p.description}</div>

          {tabs.length > 0 && (
            <div className="mt-8">
              <div className="mb-3 flex items-center gap-2">
                {tabs.map(([k, l]) => (
                  <button key={k} onClick={() => setTab(k)} className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${tab === k ? 'border-2 border-ink bg-primary text-white shadow-pop-sm' : 'border-2 border-ink bg-surface hover:bg-gold/40'}`}>
                    {k === 'paper' ? <FileText size={15} /> : <PlayCircle size={15} />} {l}
                  </button>
                ))}
                {tab === 'paper' && p.pdf && (
                  <div className="ml-auto flex gap-2">
                    <a href={assetUrl(p.pdf.url)} target="_blank" rel="noopener noreferrer" className="btn-ghost btn-sm"><ExternalLink size={14} /> Open</a>
                    <a href={assetUrl(p.pdf.url)} download={p.pdf.name} className="btn-ghost btn-sm"><Download size={14} /> Download</a>
                  </div>
                )}
              </div>
              <div className="overflow-hidden rounded-2xl border-2 border-ink bg-surface shadow-pop-sm">
                {tab === 'paper' && p.pdf && <iframe title="Paper preview" src={assetUrl(p.pdf.url)} className="h-[75vh] w-full" />}
                {tab === 'video' && p.videoFile && <video controls className="aspect-video w-full bg-black" src={assetUrl(p.videoFile)} />}
                {tab === 'video' && !p.videoFile && embed && <iframe title="Video" className="aspect-video w-full" src={embed} allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen />}
                {tab === 'video' && !p.videoFile && !embed && p.links?.video && (
                  <div className="p-8 text-center"><a className="btn-primary" href={p.links.video} target="_blank" rel="noopener noreferrer"><PlayCircle size={16} /> Watch video</a></div>
                )}
              </div>
            </div>
          )}

          <div className="mt-12"><CommentSection projectId={p.id} ownerId={p.authorId} /></div>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5">
            <div className="flex items-end gap-2">
              <span className="font-display text-5xl font-extrabold leading-none">{p.ratingCount ? p.ratingAvg.toFixed(1) : '–'}</span>
              <span className="pb-1 text-sm text-muted">{p.ratingCount} rating{p.ratingCount === 1 ? '' : 's'}</span>
            </div>
            <div className="mt-2"><StarRating value={p.ratingAvg} readOnly size={20} /></div>
            <div className="mt-4 border-t border-line pt-4">
              {isOwner ? <p className="text-sm text-muted">You cannot rate your own work.</p> : (
                <>
                  <p className="mb-1.5 text-sm font-medium">{p.myRating ? 'Your rating' : 'Rate this'}</p>
                  <StarRating value={p.myRating} onChange={rate} size={28} />
                </>
              )}
            </div>
          </div>

          {p.author && (
            <div className="card p-5">
              <Link href={`/u/${p.author.id}`} className="flex items-center gap-3">
                <Avatar name={p.author.name} src={p.author.image} size={48} />
                <div className="min-w-0">
                  <p className="truncate font-semibold hover:text-primary">{p.author.name}</p>
                  <p className="truncate text-xs text-muted">{p.author.dept} · Batch {p.author.batch}</p>
                </div>
              </Link>
              {p.author.bio && <p className="mt-3 text-sm text-muted">{p.author.bio}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                <LinkBtn href={p.author.linkedin} icon={Linkedin}>LinkedIn</LinkBtn>
                <LinkBtn href={p.author.github} icon={Github}>GitHub</LinkBtn>
                <LinkBtn href={p.author.website} icon={Globe}>Portfolio</LinkBtn>
              </div>
            </div>
          )}

          {(isOwner || user.role === 'admin') && (
            <div className="card flex flex-wrap gap-2 p-4">
              {isOwner && <Link href={`/projects/${p.id}/edit`} className="btn-ghost btn-sm"><Pencil size={14} /> Edit</Link>}
              <button onClick={remove} className="btn-ghost btn-sm text-red"><Trash2 size={14} /> {isOwner ? 'Delete' : 'Delete (admin)'}</button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
