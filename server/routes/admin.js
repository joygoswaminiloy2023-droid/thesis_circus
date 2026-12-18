const router = require('express').Router();
const { col, oid } = require('../db');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { notify } = require('../utils/realtime');
const { wrap, clean, escapeRx, publicUser } = require('../utils/helpers');

router.use(requireAuth, requireAdmin);

function lastMonths(n) {
  const now = new Date();
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({ y: d.getFullYear(), m: d.getMonth() + 1, label: d.toLocaleString('en', { month: 'short', year: '2-digit' }) });
  }
  return out;
}

async function monthlyCounts(name, months, extra = {}) {
  const start = new Date(months[0].y, months[0].m - 1, 1);
  const rows = await col(name).aggregate([
    { $match: { createdAt: { $gte: start }, ...extra } },
    { $group: { _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } }, count: { $sum: 1 } } },
  ]).toArray();
  const map = new Map(rows.map((r) => [`${r._id.y}-${r._id.m}`, r.count]));
  return months.map((mo) => ({ label: mo.label, count: map.get(`${mo.y}-${mo.m}`) || 0 }));
}

// Admins are staff, not students: they are left out of every user count
const NOT_ADMIN = { role: { $ne: 'admin' } };

const groupCount = (name, field, match = {}) =>
  col(name).aggregate([
    { $match: match },
    { $group: { _id: { $ifNull: [`$${field}`, 'Not set'] }, value: { $sum: 1 } } },
    { $sort: { value: -1 } },
  ]).toArray().then((rows) => rows.map((r) => ({ name: r._id || 'Not set', value: r.value })));

// ---------- Dashboard statistics ----------
router.get('/stats', wrap(async (req, res) => {
  const now = new Date();
  const months = lastMonths(12);
  const monthStart = new Date(months[0].y, months[0].m - 1, 1);
  const thirtyAgo = new Date(Date.now() - 30 * 864e5);

  const [
    totalUsers, totalProjects, totalComments, totalRatings, banned, restricted, newUsers30,
    usersBefore, usersMonthly, projectsMonthly, byDept, byType, byProvider, ratingRows,
    topProjects, contributors, withLinkedin, withGithub, withWebsite, projGithub, projLive, projLinkedin, projVideo,
  ] = await Promise.all([
    col('users').countDocuments(NOT_ADMIN),
    col('projects').countDocuments(),
    col('comments').countDocuments(),
    col('ratings').countDocuments(),
    col('users').countDocuments({ ...NOT_ADMIN, banned: true }),
    col('users').countDocuments({ ...NOT_ADMIN, restrictedUntil: { $gt: now } }),
    col('users').countDocuments({ ...NOT_ADMIN, createdAt: { $gte: thirtyAgo } }),
    col('users').countDocuments({ ...NOT_ADMIN, createdAt: { $lt: monthStart } }),
    monthlyCounts('users', months, NOT_ADMIN),
    monthlyCounts('projects', months),
    groupCount('users', 'dept', NOT_ADMIN),
    groupCount('projects', 'type'),
    groupCount('users', 'provider', NOT_ADMIN),
    col('ratings').aggregate([{ $group: { _id: '$value', value: { $sum: 1 } } }]).toArray(),
    col('projects').find({ ratingCount: { $gte: 1 } }).sort({ score: -1 }).limit(5)
      .project({ title: 1, authorName: 1, ratingAvg: 1, ratingCount: 1 }).toArray(),
    col('projects').aggregate([
      { $group: { _id: '$authorId', name: { $first: '$authorName' }, count: { $sum: 1 } } },
      { $sort: { count: -1 } }, { $limit: 5 },
    ]).toArray(),
    col('users').countDocuments({ ...NOT_ADMIN, linkedin: { $nin: ['', null] } }),
    col('users').countDocuments({ ...NOT_ADMIN, github: { $nin: ['', null] } }),
    col('users').countDocuments({ ...NOT_ADMIN, website: { $nin: ['', null] } }),
    col('projects').countDocuments({ 'links.github': { $nin: ['', null] } }),
    col('projects').countDocuments({ 'links.live': { $nin: ['', null] } }),
    col('projects').countDocuments({ 'links.linkedin': { $nin: ['', null] } }),
    col('projects').countDocuments({ $or: [{ 'links.video': { $nin: ['', null] } }, { videoFile: { $ne: null } }] }),
  ]);

  let running = usersBefore;
  const monthlyUsers = usersMonthly.map((m, i) => {
    running += m.count;
    const prev = i > 0 ? usersMonthly[i - 1].count : null;
    const growth = prev === null ? null : prev === 0 ? (m.count > 0 ? 100 : 0) : Math.round(((m.count - prev) / prev) * 100);
    return { label: m.label, count: m.count, total: running, growth };
  });

  const ratingDist = [1, 2, 3, 4, 5].map((s) => ({ name: `${s} star`, value: ratingRows.find((r) => r._id === s)?.value || 0 }));

  res.json({
    totals: { users: totalUsers, projects: totalProjects, comments: totalComments, ratings: totalRatings, banned, restricted, newUsers30 },
    monthlyUsers,
    monthlyProjects: projectsMonthly,
    byDept, byType, byProvider, ratingDist,
    topProjects: topProjects.map((p) => ({ id: String(p._id), title: p.title, author: p.authorName, avg: p.ratingAvg, count: p.ratingCount })),
    contributors: contributors.map((c) => ({ id: String(c._id), name: c.name, count: c.count })),
    sharing: {
      users: { linkedin: withLinkedin, github: withGithub, website: withWebsite },
      projects: { github: projGithub, live: projLive, linkedin: projLinkedin, video: projVideo },
    },
  });
}));

// ---------- Users ----------
router.get('/users', wrap(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = 15;
  const now = new Date();
  const filter = { ...NOT_ADMIN };
  const q = clean(req.query.q, 80);
  if (q) {
    const rx = new RegExp(escapeRx(q), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { dept: rx }, { batch: rx }];
  }
  if (req.query.status === 'banned') filter.banned = true;
  else if (req.query.status === 'restricted') filter.restrictedUntil = { $gt: now };
  else if (req.query.status === 'active') { filter.banned = { $ne: true }; }

  const [users, total] = await Promise.all([
    col('users').find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
    col('users').countDocuments(filter),
  ]);
  const ids = users.map((u) => u._id);
  const [pc, cc] = await Promise.all([
    col('projects').aggregate([{ $match: { authorId: { $in: ids } } }, { $group: { _id: '$authorId', n: { $sum: 1 } } }]).toArray(),
    col('comments').aggregate([{ $match: { userId: { $in: ids } } }, { $group: { _id: '$userId', n: { $sum: 1 } } }]).toArray(),
  ]);
  const pMap = new Map(pc.map((r) => [String(r._id), r.n]));
  const cMap = new Map(cc.map((r) => [String(r._id), r.n]));

  res.json({
    items: users.map((u) => ({
      ...publicUser(u),
      banned: !!u.banned, banReason: u.banReason || '',
      restrictedUntil: u.restrictedUntil && new Date(u.restrictedUntil) > now ? u.restrictedUntil : null,
      lastLoginAt: u.lastLoginAt || null,
      projectCount: pMap.get(String(u._id)) || 0,
      commentCount: cMap.get(String(u._id)) || 0,
    })),
    total, page, pages: Math.max(1, Math.ceil(total / limit)),
  });
}));

router.get('/users/:id', wrap(async (req, res) => {
  const _id = oid(req.params.id);
  const u = _id && (await col('users').findOne({ _id }));
  if (!u) return res.status(404).json({ message: 'User not found.' });
  const [projects, comments, ratings] = await Promise.all([
    col('projects').find({ authorId: _id }).sort({ createdAt: -1 }).toArray(),
    col('comments').countDocuments({ userId: _id }),
    col('ratings').countDocuments({ userId: _id }),
  ]);
  res.json({
    user: { ...publicUser(u), banned: !!u.banned, banReason: u.banReason || '', restrictedUntil: u.restrictedUntil || null, lastLoginAt: u.lastLoginAt || null },
    stats: { projects: projects.length, comments, ratings, views: projects.reduce((s, p) => s + (p.views || 0), 0) },
    projects: projects.map((p) => ({
      id: String(p._id), title: p.title, type: p.type, ratingAvg: p.ratingAvg, ratingCount: p.ratingCount,
      commentCount: p.commentCount, views: p.views, links: p.links, createdAt: p.createdAt,
    })),
  });
}));

async function targetUser(req, res) {
  const _id = oid(req.params.id);
  const u = _id && (await col('users').findOne({ _id }));
  if (!u) { res.status(404).json({ message: 'User not found.' }); return null; }
  if (u.role === 'admin') { res.status(400).json({ message: 'Admins cannot be banned or restricted.' }); return null; }
  return u;
}

router.post('/users/:id/restrict', wrap(async (req, res) => {
  const u = await targetUser(req, res);
  if (!u) return;
  const days = parseInt(req.body.days);
  if (!(days >= 1 && days <= 365)) return res.status(400).json({ message: 'Choose 1 to 365 days.' });
  const until = new Date(Date.now() + days * 864e5);
  await col('users').updateOne({ _id: u._id }, { $set: { restrictedUntil: until } });
  await notify({
    userId: u._id, type: 'admin', from: req.user,
    message: `Your account is restricted for ${days} day${days > 1 ? 's' : ''} (until ${until.toDateString()}). You can browse but not post, rate or comment.`,
  });
  res.json({ ok: true, restrictedUntil: until });
}));

router.post('/users/:id/ban', wrap(async (req, res) => {
  const u = await targetUser(req, res);
  if (!u) return;
  await col('users').updateOne({ _id: u._id }, { $set: { banned: true, banReason: clean(req.body.reason, 200), bannedAt: new Date() } });
  res.json({ ok: true });
}));

router.post('/users/:id/unban', wrap(async (req, res) => {
  const _id = oid(req.params.id);
  if (!_id) return res.status(404).json({ message: 'User not found.' });
  await col('users').updateOne({ _id }, { $set: { banned: false, banReason: '', restrictedUntil: null } });
  res.json({ ok: true });
}));

// ---------- Feedback submitted by users ----------
router.get('/feedback', wrap(async (req, res) => {
  const items = await col('feedback').find().sort({ createdAt: -1 }).limit(100).toArray();
  res.json({ items: items.map((f) => ({ id: String(f._id), name: f.name, email: f.email, mood: f.mood, message: f.message, page: f.page, createdAt: f.createdAt })) });
}));

module.exports = router;
