'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { FileText, Film, ImageIcon, X } from 'lucide-react';
import { api } from '@/lib/api';
import Spinner from './Spinner';

function FilePick({ label, hint, accept, icon: Icon, file, existing, onPick, onClear }) {
  const name = file?.name || existing;
  return (
    <div>
      <span className="label">{label}</span>
      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-line bg-surface px-3.5 py-3 text-sm transition hover:border-primary/60">
        <Icon size={18} className="shrink-0 text-primary" />
        <span className="min-w-0 flex-1 truncate">{name || <span className="text-muted">{hint}</span>}</span>
        {name && <button type="button" onClick={(e) => { e.preventDefault(); onClear(); }} aria-label="Remove file" className="text-muted hover:text-red"><X size={16} /></button>}
        <input type="file" accept={accept} className="sr-only" onChange={(e) => e.target.files?.[0] && onPick(e.target.files[0])} />
      </label>
    </div>
  );
}

export default function ProjectForm({ initial }) {
  const router = useRouter();
  const editing = !!initial;
  const [f, setF] = useState({
    title: initial?.title || '', type: initial?.type || 'thesis', description: initial?.description || '',
    supervisor: initial?.supervisor || '', tags: (initial?.tags || []).join(', '),
    github: initial?.links?.github || '', live: initial?.links?.live || '', linkedin: initial?.links?.linkedin || '', video: initial?.links?.video || '',
  });
  const [files, setFiles] = useState({ pdf: null, video: null, cover: null });
  const [removed, setRemoved] = useState({ pdf: false, video: false, cover: false });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const form = new FormData();
      Object.entries(f).forEach(([k, v]) => form.append(k, v));
      Object.entries(files).forEach(([k, v]) => v && form.append(k, v));
      if (editing) Object.entries(removed).forEach(([k, v]) => v && !files[k] && form.append(`remove${k[0].toUpperCase()}${k.slice(1)}`, 'true'));
      const d = await api(editing ? `/api/projects/${initial.id}` : '/api/projects', { method: editing ? 'PUT' : 'POST', form });
      toast.success(editing ? 'Changes saved' : 'Published. Go collect your stars.');
      router.push(`/projects/${d.project.id}`);
    } catch (err) {
      toast.error(err.message);
      if (err.code === 'PROFILE_INCOMPLETE') router.push('/profile');
    }
    setBusy(false);
  };

  const existing = (k, val) => (!removed[k] && val ? val : null);

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="card space-y-5 p-6">
        <div className="flex gap-2" role="radiogroup" aria-label="Type">
          {[['thesis', 'Thesis paper'], ['project', 'Project']].map(([v, l]) => (
            <button type="button" key={v} role="radio" aria-checked={f.type === v} onClick={() => setF((s) => ({ ...s, type: v }))}
              className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${f.type === v ? 'border-primary bg-primary text-white' : 'border-line hover:border-primary/60'}`}>{l}</button>
          ))}
        </div>
        <div>
          <label className="label" htmlFor="title">Title</label>
          <input id="title" className="input" value={f.title} onChange={set('title')} required minLength={3} maxLength={150} />
        </div>
        <div>
          <label className="label" htmlFor="desc">Description</label>
          <textarea id="desc" className="input" rows={8} value={f.description} onChange={set('description')} required minLength={20} maxLength={8000}
            placeholder="What problem did you tackle, how did you do it, and what did you find? Line breaks are kept." />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="sup">Supervisor <span className="font-normal text-muted">(optional)</span></label>
            <input id="sup" className="input" value={f.supervisor} onChange={set('supervisor')} maxLength={80} />
          </div>
          <div>
            <label className="label" htmlFor="tags">Tags <span className="font-normal text-muted">(comma separated)</span></label>
            <input id="tags" className="input" placeholder="machine learning, iot, nextjs" value={f.tags} onChange={set('tags')} />
          </div>
        </div>
      </div>

      <div className="card space-y-5 p-6">
        <h2 className="font-display text-lg font-bold">Files</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <FilePick label="Paper (PDF, up to 25 MB)" hint="Choose a PDF" accept="application/pdf" icon={FileText} file={files.pdf} existing={existing('pdf', initial?.pdf?.name)}
            onPick={(file) => { setFiles((s) => ({ ...s, pdf: file })); setRemoved((s) => ({ ...s, pdf: false })); }} onClear={() => { setFiles((s) => ({ ...s, pdf: null })); setRemoved((s) => ({ ...s, pdf: true })); }} />
          <FilePick label="Cover image (optional)" hint="Choose an image" accept="image/png,image/jpeg,image/webp" icon={ImageIcon} file={files.cover} existing={existing('cover', initial?.cover && 'Current cover')}
            onPick={(file) => { setFiles((s) => ({ ...s, cover: file })); setRemoved((s) => ({ ...s, cover: false })); }} onClear={() => { setFiles((s) => ({ ...s, cover: null })); setRemoved((s) => ({ ...s, cover: true })); }} />
          <FilePick label="Demo video file (optional, up to 150 MB)" hint="Choose an MP4 or WEBM" accept="video/mp4,video/webm,video/quicktime" icon={Film} file={files.video} existing={existing('video', initial?.videoFile && 'Current video')}
            onPick={(file) => { setFiles((s) => ({ ...s, video: file })); setRemoved((s) => ({ ...s, video: false })); }} onClear={() => { setFiles((s) => ({ ...s, video: null })); setRemoved((s) => ({ ...s, video: true })); }} />
        </div>
      </div>

      <div className="card space-y-4 p-6">
        <h2 className="font-display text-lg font-bold">Links</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {[['live', 'Project website'], ['github', 'GitHub repository'], ['linkedin', 'LinkedIn post about it'], ['video', 'Video link (YouTube embeds here)']].map(([k, l]) => (
            <div key={k}>
              <label className="label" htmlFor={k}>{l}</label>
              <input id={k} type="url" className="input" placeholder="https://" value={f[k]} onChange={set(k)} />
            </div>
          ))}
        </div>
      </div>

      <button className="btn-primary px-6 py-3" disabled={busy}>{busy ? <Spinner size={18} /> : editing ? 'Save changes' : 'Publish'}</button>
    </form>
  );
}
