import Link from 'next/link';
import { Eye, MessageCircle, Star, FileText } from 'lucide-react';
import { assetUrl } from '@/lib/api';
import Avatar from './Avatar';

// Solid sticker colours instead of gradients
const COVERS = ['bg-primary', 'bg-blue', 'bg-teal', 'bg-gold text-[#1c1612]', 'bg-[#b05cff]'];
const pick = (s = '') => COVERS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % COVERS.length];

export default function ProjectCard({ p }) {
  const cover = assetUrl(p.cover);
  return (
    <Link href={`/projects/${p.id}`} className="ticket card group flex flex-col transition duration-200 hover:-translate-y-1.5 hover:rotate-[-0.6deg] hover:shadow-pop">
      <div className={`relative h-36 overflow-hidden rounded-t-[14px] border-b-2 border-ink text-white ${cover ? 'bg-line' : `${pick(p.title)} dots`}`}>
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <span className="absolute -bottom-6 -right-1 select-none font-display text-[110px] font-extrabold leading-none opacity-30">
            {p.type === 'thesis' ? 'T' : 'P'}
          </span>
        )}
        <span className="badge absolute left-3 top-3 bg-surface text-ink">{p.type === 'thesis' ? 'Thesis' : 'Project'}</span>
        {p.pdf && <span className="badge absolute right-3 top-3 bg-surface text-ink"><FileText size={12} /> PDF</span>}
      </div>

      <div className="flex-1 p-4">
        <h3 className="line-clamp-2 font-display text-lg font-extrabold leading-snug">{p.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted">{p.description}</p>
      </div>

      <div className="ticket-perf" />
      <div className="flex items-center gap-3 px-4 py-3">
        <Avatar name={p.authorName} src={p.authorImage} size={30} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{p.authorName}</p>
          <p className="truncate text-xs text-muted">{p.authorDept} · Batch {p.authorBatch}</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted">
          <span className="flex items-center gap-1 font-bold text-ink"><Star size={14} className="text-gold" fill="currentColor" stroke="rgb(var(--ink))" strokeWidth={1.5} /> {p.ratingCount ? p.ratingAvg.toFixed(1) : '–'}</span>
          <span className="flex items-center gap-1"><MessageCircle size={13} /> {p.commentCount}</span>
          <span className="hidden items-center gap-1 sm:flex"><Eye size={13} /> {p.views}</span>
        </div>
      </div>
    </Link>
  );
}
