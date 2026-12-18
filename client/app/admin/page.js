'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import toast from 'react-hot-toast';
import {
  Bar, BarChart, CartesianGrid, Cell, ComposedChart, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { Heart, Smile, Meh, Frown, Bug, MessageSquare, Ban, Clock, Eye, Folder, Search, ShieldCheck, Star, Trash2, Undo2, Users } from 'lucide-react';
import { api } from '@/lib/api';
import { CHART_COLORS } from '@/lib/constants';
import { fmtDate } from '@/lib/utils';
import Protected from '@/components/Protected';
import Avatar from '@/components/Avatar';
import Modal from '@/components/Modal';
import Spinner from '@/components/Spinner';

export default function AdminPage() {
  return <Protected admin><Admin /></Protected>;
}

function Admin() {
  const [tab, setTab] = useState('overview');
  return (
    <div className="container-x py-10">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/15 text-primary"><ShieldCheck /></span>
        <div><h1 className="page-title">Admin panel</h1><p className="text-sm text-muted">Moderate students, remove work, watch the numbers.</p></div>
      </div>
      <div className="mt-6 inline-flex rounded-xl border border-line bg-surface p-1" role="tablist">
        {[['overview', 'Statistics'], ['users', 'Students'], ['projects', 'Projects'], ['feedback', 'Feedback']].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`rounded-lg px-5 py-2 text-sm font-semibold transition ${tab === k ? 'bg-primary text-white' : 'text-muted hover:text-ink'}`}>{l}</button>
        ))}
      </div>
      <div className="mt-8">
        {tab === 'overview' && <Overview />}
        {tab === 'users' && <UsersTab />}
        {tab === 'projects' && <ProjectsTab />}
        {tab === 'feedback' && <FeedbackTab />}
      </div>
    </div>
  );
}

/* ---------------- Feedback submitted by users ---------------- */
const FEEDBACK_MOOD_ICONS = { love: Heart, nice: Smile, meh: Meh, annoyed: Frown, bug: Bug };

function FeedbackTab() {
  const [items, setItems] = useState(null);
  useEffect(() => { api('/api/admin/feedback').then((d) => setItems(d.items)).catch((e) => { toast.error(e.message); setItems([]); }); }, []);
  if (items === null) return <div className="py-16 text-center"><Spinner /></div>;
  if (!items.length) return <div className="card py-14 text-center text-sm text-muted">No feedback yet. Quiet circus.</div>;
  return (
    <div className="space-y-3">
      {items.map((f) => (
        <div key={f.id} className="card p-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gold/30">{(() => { const MoodIcon = FEEDBACK_MOOD_ICONS[f.mood] || MessageSquare; return <MoodIcon size={17} />; })()}</span>
            <span className="font-bold">{f.name}</span>
            {f.email && <a href={`mailto:${f.email}`} className="text-primary hover:underline">{f.email}</a>}
            <span className="text-xs text-muted">{fmtDate(f.createdAt)} · {f.page || '-'}</span>
            <span className="badge ml-auto bg-teal text-white">Received</span>
          </div>
          <p className="prose-plain mt-2 text-sm">{f.message}</p>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Statistics ---------------- */
function useChartTheme() {
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === 'dark';
  return {
    tick: dark ? '#9A93B5' : '#6B6585',
    grid: dark ? '#2C2745' : '#E2DEF0',
    tip: { background: dark ? '#1B1730' : '#fff', border: `1px solid ${dark ? '#2C2745' : '#E2DEF0'}`, borderRadius: 12, color: dark ? '#F2EFFB' : '#1A1530', fontSize: 13 },
  };
}

function Stat({ icon: Icon, label, value, tone = 'text-primary bg-primary/15' }) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <span className={`grid h-12 w-12 place-items-center rounded-xl ${tone}`}><Icon size={22} /></span>
      <div><p className="font-display text-3xl font-extrabold leading-none">{value}</p><p className="mt-1 text-sm text-muted">{label}</p></div>
    </div>
  );
}

const ChartCard = ({ title, sub, children, className = '' }) => (
  <div className={`card p-5 ${className}`}>
    <h3 className="font-display text-lg font-bold">{title}</h3>
    {sub && <p className="text-xs text-muted">{sub}</p>}
    <div className="mt-4 h-64">{children}</div>
  </div>
);

function Donut({ data, tip }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (!total) return <p className="grid h-full place-items-center text-sm text-muted">No data yet</p>;
  return (
    <ResponsiveContainer>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="85%" paddingAngle={2} stroke="none">
          {data.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
        </Pie>
        <Tooltip contentStyle={tip} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

function Overview() {
  const t = useChartTheme();
  const [s, setS] = useState(null);
  useEffect(() => { api('/api/admin/stats').then(setS).catch((e) => toast.error(e.message)); }, []);
  if (!s) return <div className="py-20 text-center"><Spinner /></div>;
  const T = s.totals;
  const axis = { stroke: t.tick, fontSize: 12, tickLine: false, axisLine: false };
  const last = s.monthlyUsers[s.monthlyUsers.length - 1];
  const share = (n, of) => (of ? Math.round((n / of) * 100) : 0);
  const typeLabel = s.byType.map((x) => ({ ...x, name: x.name === 'thesis' ? 'Thesis' : x.name === 'project' ? 'Project' : x.name }));
  const provLabel = s.byProvider.map((x) => ({ ...x, name: x.name === 'google' ? 'Google' : 'Email' }));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Users} label="Students joined (admins not counted)" value={T.users} />
        <Stat icon={Folder} label="Projects and thesis" value={T.projects} tone="text-red bg-red/15" />
        <Stat icon={MessageSquare} label="Comments" value={T.comments} tone="text-[#1f9d7e] bg-[#2DBE9B]/15" />
        <Stat icon={Star} label="Ratings given" value={T.ratings} tone="text-[#b58300] bg-gold/25" />
        <Stat icon={Users} label="New in last 30 days" value={T.newUsers30} />
        <Stat icon={Clock} label="Restricted now" value={T.restricted} tone="text-[#b58300] bg-gold/25" />
        <Stat icon={Ban} label="Banned" value={T.banned} tone="text-red bg-red/15" />
        <Stat icon={Users} label="Growth this month" value={last?.growth === null || last?.growth === undefined ? '–' : `${last.growth > 0 ? '+' : ''}${last.growth}%`} tone="text-[#1f9d7e] bg-[#2DBE9B]/15" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Monthly signups" sub="Bars: new students per month. Line: total students.">
          <ResponsiveContainer>
            <ComposedChart data={s.monthlyUsers}>
              <CartesianGrid stroke={t.grid} vertical={false} />
              <XAxis dataKey="label" {...axis} />
              <YAxis yAxisId="l" allowDecimals={false} {...axis} />
              <YAxis yAxisId="r" orientation="right" allowDecimals={false} {...axis} />
              <Tooltip contentStyle={t.tip} cursor={{ fill: 'rgba(109,74,255,0.08)' }} />
              <Bar yAxisId="l" dataKey="count" name="New students" fill="#6D4AFF" radius={[6, 6, 0, 0]} />
              <Line yAxisId="r" dataKey="total" name="Total students" stroke="#FF4D5E" strokeWidth={2.5} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Growth rate" sub="Change in new signups compared with the previous month (%).">
          <ResponsiveContainer>
            <LineChart data={s.monthlyUsers.filter((m) => m.growth !== null)}>
              <CartesianGrid stroke={t.grid} vertical={false} />
              <XAxis dataKey="label" {...axis} />
              <YAxis unit="%" {...axis} />
              <Tooltip contentStyle={t.tip} formatter={(v) => `${v}%`} />
              <Line dataKey="growth" name="Growth" stroke="#2DBE9B" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Monthly submissions" sub="Thesis and projects published per month.">
          <ResponsiveContainer>
            <BarChart data={s.monthlyProjects}>
              <CartesianGrid stroke={t.grid} vertical={false} />
              <XAxis dataKey="label" {...axis} />
              <YAxis allowDecimals={false} {...axis} />
              <Tooltip contentStyle={t.tip} cursor={{ fill: 'rgba(255,192,46,0.12)' }} />
              <Bar dataKey="count" name="Submissions" fill="#FFC02E" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Rating distribution" sub="How students score each other's work.">
          <ResponsiveContainer>
            <BarChart data={s.ratingDist}>
              <CartesianGrid stroke={t.grid} vertical={false} />
              <XAxis dataKey="name" {...axis} />
              <YAxis allowDecimals={false} {...axis} />
              <Tooltip contentStyle={t.tip} cursor={{ fill: 'rgba(255,77,94,0.08)' }} />
              <Bar dataKey="value" name="Ratings" radius={[6, 6, 0, 0]}>{s.ratingDist.map((_, i) => <Cell key={i} fill={CHART_COLORS[(i + 1) % 3 === 0 ? 2 : i % 2 ? 0 : 1]} />)}</Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <ChartCard title="Students by department"><Donut data={s.byDept} tip={t.tip} /></ChartCard>
        <ChartCard title="Thesis vs project"><Donut data={typeLabel} tip={t.tip} /></ChartCard>
        <ChartCard title="Sign-in method"><Donut data={provLabel} tip={t.tip} /></ChartCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-5">
          <h3 className="font-display text-lg font-bold">What students share</h3>
          <p className="text-xs text-muted">Share of students with each profile link, and of projects with each link.</p>
          <div className="mt-4 space-y-3.5">
            {[
              ['LinkedIn on profile', s.sharing.users.linkedin, T.users], ['GitHub on profile', s.sharing.users.github, T.users], ['Website on profile', s.sharing.users.website, T.users],
              ['Projects with repo', s.sharing.projects.github, T.projects], ['Projects with live site', s.sharing.projects.live, T.projects],
              ['Projects with LinkedIn post', s.sharing.projects.linkedin, T.projects], ['Projects with video', s.sharing.projects.video, T.projects],
            ].map(([l, n, of]) => (
              <div key={l}>
                <div className="mb-1 flex justify-between text-xs"><span>{l}</span><span className="font-semibold">{n} ({share(n, of)}%)</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-primary" style={{ width: `${share(n, of)}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <h3 className="font-display text-lg font-bold">Top rated work</h3>
          <ul className="mt-4 space-y-3">
            {s.topProjects.length === 0 && <li className="text-sm text-muted">No ratings yet.</li>}
            {s.topProjects.map((p) => (
              <li key={p.id}><Link href={`/projects/${p.id}`} className="flex items-center justify-between gap-3 text-sm hover:text-primary">
                <span className="min-w-0"><span className="block truncate font-medium">{p.title}</span><span className="text-xs text-muted">{p.author}</span></span>
                <span className="flex shrink-0 items-center gap-1 font-semibold"><Star size={14} className="text-gold" fill="currentColor" />{p.avg.toFixed(1)} <span className="text-xs font-normal text-muted">({p.count})</span></span>
              </Link></li>
            ))}
          </ul>
        </div>
        <div className="card p-5">
          <h3 className="font-display text-lg font-bold">Most active students</h3>
          <ul className="mt-4 space-y-3">
            {s.contributors.length === 0 && <li className="text-sm text-muted">No submissions yet.</li>}
            {s.contributors.map((c, i) => (
              <li key={c.id} className="flex items-center justify-between text-sm"><Link href={`/u/${c.id}`} className="font-medium hover:text-primary">{i + 1}. {c.name}</Link><span className="text-muted">{c.count} shared</span></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Students ---------------- */
function UsersTab() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [detail, setDetail] = useState(null);
  const [restrict, setRestrict] = useState(null);

  const load = useCallback(() => {
    const p = new URLSearchParams({ page: String(page) });
    if (q.trim()) p.set('q', q.trim());
    if (status) p.set('status', status);
    api(`/api/admin/users?${p}`).then(setData).catch((e) => toast.error(e.message));
  }, [q, status, page]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const ban = async (u) => {
    const reason = prompt(`Ban ${u.name}? Optional reason shown to them:`, '');
    if (reason === null) return;
    try { await api(`/api/admin/users/${u.id}/ban`, { method: 'POST', body: { reason } }); toast.success(`${u.name} banned`); load(); } catch (e) { toast.error(e.message); }
  };
  const unban = async (u) => {
    try { await api(`/api/admin/users/${u.id}/unban`, { method: 'POST' }); toast.success(`${u.name} restored`); load(); } catch (e) { toast.error(e.message); }
  };
  const openDetail = (u) => { setDetail({ loading: true }); api(`/api/admin/users/${u.id}`).then(setDetail).catch((e) => { toast.error(e.message); setDetail(null); }); };

  return (
    <div>
      <div className="card grid gap-3 p-3 sm:grid-cols-[1fr_200px]">
        <div className="relative"><Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input pl-10" placeholder="Search name, email, department, batch" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} aria-label="Search students" /></div>
        <select className="input" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Status">
          <option value="">All students</option><option value="active">Not banned</option><option value="restricted">Restricted</option><option value="banned">Banned</option>
        </select>
      </div>

      <div className="card mt-5 overflow-x-auto">
        {!data ? <div className="py-16 text-center"><Spinner /></div> : (
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-line text-xs text-muted"><tr>
              <th className="p-4 font-medium">Student</th><th className="p-4 font-medium">Dept / batch</th><th className="p-4 font-medium">Shared</th><th className="p-4 font-medium">Joined</th><th className="p-4 font-medium">Status</th><th className="p-4 text-right font-medium">Actions</th>
            </tr></thead>
            <tbody>
              {data.items.map((u) => (
                <tr key={u.id} className="border-b border-line/60 last:border-0">
                  <td className="p-4"><button onClick={() => openDetail(u)} className="flex items-center gap-3 text-left">
                    <Avatar name={u.name} src={u.image} size={36} />
                    <span><span className="block font-semibold hover:text-primary">{u.name} {u.role === 'admin' && <span className="badge ml-1 bg-primary/15 text-primary">Admin</span>}</span><span className="text-xs text-muted">{u.email}</span></span>
                  </button></td>
                  <td className="p-4">{u.dept || '–'} / {u.batch || '–'}</td>
                  <td className="p-4 text-muted">{u.projectCount} work · {u.commentCount} comments</td>
                  <td className="p-4 text-muted">{fmtDate(u.createdAt)}</td>
                  <td className="p-4">
                    {u.banned ? <span className="badge bg-red/15 text-red">Banned</span>
                      : u.restrictedUntil ? <span className="badge bg-gold/25 text-[#b58300]">Until {fmtDate(u.restrictedUntil)}</span>
                      : !u.profileComplete ? <span className="badge bg-line text-muted">Profile incomplete</span>
                      : <span className="badge bg-[#2DBE9B]/15 text-[#1f9d7e]">Active</span>}
                  </td>
                  <td className="p-4"><div className="flex justify-end gap-2">
                    <button onClick={() => openDetail(u)} className="btn-ghost btn-sm"><Eye size={14} /> View</button>
                    {u.role !== 'admin' && (u.banned || u.restrictedUntil ? (
                      <button onClick={() => unban(u)} className="btn-ghost btn-sm"><Undo2 size={14} /> Restore</button>
                    ) : null)}
                    {u.role !== 'admin' && !u.banned && <button onClick={() => setRestrict(u)} className="btn-ghost btn-sm"><Clock size={14} /> Restrict</button>}
                    {u.role !== 'admin' && !u.banned && <button onClick={() => ban(u)} className="btn-ghost btn-sm text-red"><Ban size={14} /> Ban</button>}
                  </div></td>
                </tr>
              ))}
              {data.items.length === 0 && <tr><td colSpan={6} className="p-12 text-center text-muted">No students match.</td></tr>}
            </tbody>
          </table>
        )}
      </div>

      {data && data.pages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <button className="btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
          <span className="text-sm text-muted">Page {page} of {data.pages} · {data.total} students</span>
          <button className="btn-ghost btn-sm" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      )}

      <RestrictModal user={restrict} onClose={() => setRestrict(null)} onDone={() => { setRestrict(null); load(); }} />
      <DetailModal d={detail} onClose={() => setDetail(null)} />
    </div>
  );
}

function RestrictModal({ user, onClose, onDone }) {
  const [days, setDays] = useState(7);
  const [custom, setCustom] = useState('');
  const [busy, setBusy] = useState(false);
  const value = custom ? parseInt(custom) : days;
  const submit = async () => {
    setBusy(true);
    try {
      await api(`/api/admin/users/${user.id}/restrict`, { method: 'POST', body: { days: value } });
      toast.success(`${user.name} restricted for ${value} day${value > 1 ? 's' : ''}`);
      onDone();
    } catch (e) { toast.error(e.message); }
    setBusy(false);
  };
  return (
    <Modal open={!!user} onClose={onClose} title={`Restrict ${user?.name || ''}`}>
      <p className="text-sm text-muted">They can still sign in and browse, but cannot upload, rate or comment until the time is up.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {[1, 3, 5, 7, 10, 15, 30].map((d) => (
          <button key={d} onClick={() => { setDays(d); setCustom(''); }} className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${!custom && days === d ? 'border-primary bg-primary text-white' : 'border-line hover:border-primary/60'}`}>{d} day{d > 1 ? 's' : ''}</button>
        ))}
      </div>
      <div className="mt-3"><label className="label" htmlFor="cd">Or custom days (1 to 365)</label>
        <input id="cd" type="number" min="1" max="365" className="input" value={custom} onChange={(e) => setCustom(e.target.value)} /></div>
      <div className="mt-5 flex justify-end gap-2">
        <button className="btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn-red" onClick={submit} disabled={busy || !(value >= 1 && value <= 365)}>Restrict for {value || '?'} day{value > 1 ? 's' : ''}</button>
      </div>
    </Modal>
  );
}

function DetailModal({ d, onClose }) {
  const u = d?.user;
  return (
    <Modal open={!!d} onClose={onClose} title="Student profile" wide>
      {!u ? <div className="py-10 text-center"><Spinner /></div> : (
        <div className="space-y-5">
          <div className="flex items-center gap-4">
            <Avatar name={u.name} src={u.image} size={64} />
            <div className="min-w-0"><p className="font-display text-xl font-bold">{u.name}</p><p className="truncate text-sm text-muted">{u.email}</p><p className="text-sm text-muted">{u.dept || 'No department'} · Batch {u.batch || '–'} · Joined {fmtDate(u.createdAt)}</p></div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[['Work shared', d.stats.projects], ['Comments', d.stats.comments], ['Ratings given', d.stats.ratings], ['Total views', d.stats.views]].map(([l, v]) => (
              <div key={l} className="rounded-xl border border-line p-3"><p className="font-display text-2xl font-extrabold">{v}</p><p className="text-xs text-muted">{l}</p></div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            {[['LinkedIn', u.linkedin], ['GitHub', u.github], ['Website', u.website]].map(([l, h]) => h ? <a key={l} href={h} target="_blank" rel="noopener noreferrer" className="btn-ghost btn-sm">{l}</a> : <span key={l} className="badge bg-line text-muted">No {l}</span>)}
            {u.banned && <span className="badge bg-red/15 text-red">Banned{u.banReason ? `: ${u.banReason}` : ''}</span>}
            {u.restrictedUntil && new Date(u.restrictedUntil) > new Date() && <span className="badge bg-gold/25 text-[#b58300]">Restricted until {fmtDate(u.restrictedUntil)}</span>}
          </div>
          <div>
            <h4 className="mb-2 font-display font-bold">Shared work</h4>
            {d.projects.length === 0 ? <p className="text-sm text-muted">Nothing shared.</p> : (
              <ul className="max-h-56 space-y-2 overflow-y-auto">
                {d.projects.map((p) => (
                  <li key={p.id}><Link href={`/projects/${p.id}`} className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2 text-sm hover:border-primary/60">
                    <span className="truncate font-medium">{p.title}</span><span className="shrink-0 text-xs text-muted">{p.ratingAvg ? p.ratingAvg.toFixed(1) : '–'} stars · {p.commentCount} comments · {p.views} views</span>
                  </Link></li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}

/* ---------------- Projects ---------------- */
function ProjectsTab() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);

  const load = useCallback(() => {
    const p = new URLSearchParams({ page: String(page), limit: '12', sort: 'latest' });
    if (q.trim()) p.set('q', q.trim());
    api(`/api/projects?${p}`).then(setData).catch((e) => toast.error(e.message));
  }, [q, page]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const del = async (p) => {
    if (!confirm(`Delete "${p.title}" by ${p.authorName}? The student will be notified. This cannot be undone.`)) return;
    try { await api(`/api/projects/${p.id}`, { method: 'DELETE' }); toast.success('Project deleted'); load(); } catch (e) { toast.error(e.message); }
  };

  return (
    <div>
      <div className="card p-3"><div className="relative"><Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
        <input className="input pl-10" placeholder="Search title, student, tag" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} aria-label="Search projects" /></div></div>
      <div className="card mt-5 overflow-x-auto">
        {!data ? <div className="py-16 text-center"><Spinner /></div> : (
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-line text-xs text-muted"><tr>
              <th className="p-4 font-medium">Title</th><th className="p-4 font-medium">Student</th><th className="p-4 font-medium">Rating</th><th className="p-4 font-medium">Comments</th><th className="p-4 font-medium">Posted</th><th className="p-4 text-right font-medium">Actions</th>
            </tr></thead>
            <tbody>
              {data.items.map((p) => (
                <tr key={p.id} className="border-b border-line/60 last:border-0">
                  <td className="max-w-[280px] p-4"><Link href={`/projects/${p.id}`} className="block truncate font-semibold hover:text-primary">{p.title}</Link><span className="text-xs text-muted">{p.type === 'thesis' ? 'Thesis' : 'Project'}</span></td>
                  <td className="p-4"><Link href={`/u/${p.authorId}`} className="hover:text-primary">{p.authorName}</Link><span className="block text-xs text-muted">{p.authorDept} · {p.authorBatch}</span></td>
                  <td className="p-4">{p.ratingCount ? `${p.ratingAvg.toFixed(1)} (${p.ratingCount})` : '–'}</td>
                  <td className="p-4">{p.commentCount}</td>
                  <td className="p-4 text-muted">{fmtDate(p.createdAt)}</td>
                  <td className="p-4"><div className="flex justify-end"><button onClick={() => del(p)} className="btn-ghost btn-sm text-red"><Trash2 size={14} /> Delete</button></div></td>
                </tr>
              ))}
              {data.items.length === 0 && <tr><td colSpan={6} className="p-12 text-center text-muted">Nothing here.</td></tr>}
            </tbody>
          </table>
        )}
      </div>
      {data && data.pages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <button className="btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
          <span className="text-sm text-muted">Page {page} of {data.pages}</span>
          <button className="btn-ghost btn-sm" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}
