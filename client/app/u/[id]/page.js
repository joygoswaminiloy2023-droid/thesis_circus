'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { ExternalLink, Github, Globe, Linkedin } from 'lucide-react';
import { api } from '@/lib/api';
import { fmtDate } from '@/lib/utils';
import Protected from '@/components/Protected';
import Avatar from '@/components/Avatar';
import ProjectCard from '@/components/ProjectCard';
import Spinner from '@/components/Spinner';

export default function PublicProfile() {
  return <Protected><Inner /></Protected>;
}

function Inner() {
  const { id } = useParams();
  const [d, setD] = useState(null);
  const [err, setErr] = useState(null);
  useEffect(() => { api(`/api/users/${id}`).then(setD).catch((e) => setErr(e.message)); }, [id]);

  if (err) return <div className="container-x py-24 text-center font-display text-2xl font-bold">{err}</div>;
  if (!d) return <div className="grid min-h-[60vh] place-items-center"><Spinner /></div>;
  const { user: u, projects } = d;
  const links = [[u.linkedin, Linkedin, 'LinkedIn'], [u.github, Github, 'GitHub'], [u.website, Globe, 'Portfolio']].filter(([h]) => h);

  return (
    <div className="container-x py-10">
      <div className="card flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center">
        <Avatar name={u.name} src={u.image} size={88} />
        <div className="min-w-0 flex-1">
          <h1 className="page-title text-3xl">{u.name}</h1>
          <p className="text-muted">{u.dept} · Batch {u.batch} · Joined {fmtDate(u.createdAt)}</p>
          {u.bio && <p className="mt-2 max-w-xl text-sm">{u.bio}</p>}
          {links.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {links.map(([href, Icon, label]) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="btn-ghost btn-sm"><Icon size={15} /> {label} <ExternalLink size={12} className="opacity-50" /></a>
              ))}
            </div>
          )}
        </div>
      </div>

      <h2 className="mt-10 font-display text-2xl font-bold">Shared work ({projects.length})</h2>
      {projects.length === 0 ? <p className="mt-3 text-sm text-muted">Nothing shared yet.</p> : (
        <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{projects.map((p) => <ProjectCard key={p.id} p={p} />)}</div>
      )}
    </div>
  );
}
