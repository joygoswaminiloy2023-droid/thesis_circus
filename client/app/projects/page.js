'use client';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import { CONCEPT_CHIPS, DEPTS } from '@/lib/constants';
import Protected from '@/components/Protected';
import ProjectCard from '@/components/ProjectCard';
import Spinner from '@/components/Spinner';

export default function ExplorePage() {
  return <Protected><Suspense fallback={null}><Explore /></Suspense></Protected>;
}

function Explore() {
  const sp = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState(sp.get('q') || '');
  const [type, setType] = useState(sp.get('type') || '');
  const [dept, setDept] = useState(sp.get('dept') || '');
  const [sort, setSort] = useState(sp.get('sort') || 'latest');
  const [manualSort, setManualSort] = useState(!!sp.get('sort'));
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // keep the page in sync with the URL (nav "Top rated" link, search chips on the home page)
  useEffect(() => {
    setSort(sp.get('sort') || 'latest');
    setManualSort(!!sp.get('sort'));
    setQ(sp.get('q') || '');
    setPage(1);
  }, [sp]);

  // While searching, "Best match" is used unless the person picked a sort themselves
  const searching = q.trim().length > 0;
  const effectiveSort = searching && !manualSort ? 'relevance' : sort === 'relevance' && !searching ? 'latest' : sort;

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      const params = new URLSearchParams({ sort: effectiveSort, page: String(page), limit: '12' });
      if (q.trim()) params.set('q', q.trim());
      if (type) params.set('type', type);
      if (dept) params.set('dept', dept);
      api(`/api/projects?${params}`).then(setData).catch(() => setData({ items: [], total: 0, pages: 1 })).finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [q, type, dept, effectiveSort, page]);

  const changeSort = (v) => {
    setSort(v); setManualSort(true); setPage(1);
    const params = new URLSearchParams();
    if (v !== 'latest') params.set('sort', v);
    if (q.trim()) params.set('q', q.trim()); // keep the search when the sort changes
    router.replace(params.toString() ? `/projects?${params}` : '/projects');
  };
  const pickConcept = (text) => { setQ(text); setPage(1); };

  return (
    <div className="container-x py-10">
      <h1 className="page-title">{sort === 'top' ? <>Top rated <span className="hl">work</span></> : <>Explore thesis &amp; <span className="hl">projects</span></>}</h1>
      <p className="mt-1.5 text-muted">Search by title, student, tag, supervisor, or just an idea like <b>IoT</b>, <b>AI/ML</b> or <b>web application</b>.</p>

      <div className="card mt-6 grid gap-3 p-3 md:grid-cols-[1fr_auto_auto_auto]">
        <div className="relative">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input pl-10" placeholder="Search a title, a name or a concept…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} aria-label="Search" />
        </div>
        <select className="input md:w-40" value={type} onChange={(e) => { setType(e.target.value); setPage(1); }} aria-label="Type">
          <option value="">All types</option><option value="thesis">Thesis</option><option value="project">Project</option>
        </select>
        <select className="input md:w-44" value={dept} onChange={(e) => { setDept(e.target.value); setPage(1); }} aria-label="Department">
          <option value="">All departments</option>{DEPTS.map((d) => <option key={d}>{d}</option>)}
        </select>
        <select className="input md:w-44" value={effectiveSort} onChange={(e) => changeSort(e.target.value)} aria-label="Sort">
          {searching && <option value="relevance">Best match</option>}
          <option value="latest">Newest</option><option value="top">Top rated</option><option value="views">Most viewed</option><option value="comments">Most discussed</option>
        </select>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="font-hand text-xl text-muted">Search by idea:</span>
        {CONCEPT_CHIPS.map((c) => (
          <button key={c.q} onClick={() => pickConcept(c.q)}
            className={`rounded-full border-2 border-ink px-3 py-1 text-xs font-bold shadow-pop-sm transition hover:-translate-y-0.5 ${q.trim().toLowerCase() === c.q.toLowerCase() ? 'bg-ink text-bg' : 'bg-surface hover:bg-gold/50'}`}>{c.label}</button>
        ))}
        {searching && <button onClick={() => pickConcept('')} className="text-xs font-bold text-primary hover:underline">Clear search</button>}
      </div>

      {searching && data?.concepts?.length > 0 && (
        <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border-2 border-dashed border-ink/40 bg-gold/25 px-3 py-2 text-sm">
          <Sparkles size={15} className="text-primary" />
          <span>Understood as <b>{data.concepts.join(', ')}</b>. Also matching related words in descriptions:</span>
          <span className="text-muted">{data.related.slice(0, 6).join(', ')}…</span>
        </p>
      )}

      <div className="mt-8">
        {loading && !data ? <div className="py-20 text-center"><Spinner /></div> : data?.items.length === 0 ? (
          <div className="card py-16 text-center">
            <p className="text-5xl" aria-hidden="true">🕵️</p>
            <p className="mt-2 font-display text-xl font-extrabold">Nothing matches that search</p>
            <p className="mt-1 text-sm text-muted">Try fewer words, a broader idea like &quot;AI/ML&quot;, or clear the filters. Suffering loves company.</p>
          </div>
        ) : (
          <>
            {searching && data && <p className="mb-4 text-sm text-muted">{data.total} result{data.total === 1 ? '' : 's'}</p>}
            <div className={`grid gap-6 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${loading ? 'opacity-50' : ''}`}>
              {data?.items.map((p) => <ProjectCard key={p.id} p={p} />)}
            </div>
          </>
        )}
      </div>

      {data && data.pages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <button className="btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
          <span className="text-sm text-muted">Page {page} of {data.pages}</span>
          <button className="btn-ghost btn-sm" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}
