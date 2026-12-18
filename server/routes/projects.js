const router = require('express').Router();
const { col, oid } = require('../db');
const { requireAuth, requireProfile, requireActive } = require('../middleware/auth');
const { upload, urlFor, removeByUrl, removeFiles, checkLimits } = require('../utils/upload');
const { notify } = require('../utils/realtime');
const { wrap, clean, isUrl, cardUser } = require('../utils/helpers');
const { buildSearch } = require('../utils/concepts');

router.use(requireAuth);

const serialize = (p, extra = {}) => {
  const { _id, authorId, ...rest } = p;
  return { id: String(_id), authorId: String(authorId), ...rest, ...extra };
};
const listItem = (p) => serialize({ ...p, description: (p.description || '').slice(0, 220) });

const fileFields = upload.fields([
  { name: 'pdf', maxCount: 1 },
  { name: 'video', maxCount: 1 },
  { name: 'cover', maxCount: 1 },
]);

// ---------- List + search ----------
// Search understands concepts: "iot", "ai/ml" or "web application" also match related words in the description.
router.get('/', wrap(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(24, Math.max(1, parseInt(req.query.limit) || 12));
  const filter = {};
  const q = String(req.query.q || '').trim().slice(0, 80);
  const search = q ? buildSearch(q) : null;
  if (search) filter.$or = search.or;
  if (['thesis', 'project'].includes(req.query.type)) filter.type = req.query.type;
  if (req.query.dept) filter.authorDept = String(req.query.dept);
  if (req.query.author && oid(req.query.author)) filter.authorId = oid(req.query.author);

  const sorts = {
    latest: { createdAt: -1 },
    top: { score: -1, ratingCount: -1 },
    views: { views: -1 },
    comments: { commentCount: -1 },
  };
  const meta = search ? { concepts: search.matched, related: search.related } : { concepts: [], related: [] };

  // Best match: rank the matches by how well they fit the search (small collection, so done in memory)
  if (search && req.query.sort === 'relevance') {
    const all = await col('projects').find(filter).limit(400).toArray();
    const ranked = all
      .map((p) => ({ p, r: search.relevance(p) }))
      .sort((a, b) => b.r - a.r || (b.p.score || 0) - (a.p.score || 0) || new Date(b.p.createdAt) - new Date(a.p.createdAt))
      .map((x) => x.p);
    const slice = ranked.slice((page - 1) * limit, page * limit);
    return res.json({ items: slice.map(listItem), total: ranked.length, page, pages: Math.max(1, Math.ceil(ranked.length / limit)), ...meta });
  }

  const sort = sorts[req.query.sort] || sorts.latest;
  const [items, total] = await Promise.all([
    col('projects').find(filter).sort(sort).skip((page - 1) * limit).limit(limit).toArray(),
    col('projects').countDocuments(filter),
  ]);
  res.json({ items: items.map(listItem), total, page, pages: Math.max(1, Math.ceil(total / limit)), ...meta });
}));

// ---------- Top rated ----------
router.get('/top', wrap(async (req, res) => {
  const limit = Math.min(12, parseInt(req.query.limit) || 10);
  const items = await col('projects').find({ ratingCount: { $gte: 1 } }).sort({ score: -1, ratingCount: -1 }).limit(limit).toArray();
  res.json({ items: items.map(listItem) });
}));

// ---------- One project ----------
// Reading a project never changes the view count (React dev mode and page refreshes used to double count).
router.get('/:id', wrap(async (req, res) => {
  const _id = oid(req.params.id);
  if (!_id) return res.status(404).json({ message: 'Project not found.' });
  const p = await col('projects').findOne({ _id });
  if (!p) return res.status(404).json({ message: 'Project not found.' });
  const [author, mine] = await Promise.all([
    col('users').findOne({ _id: p.authorId }),
    col('ratings').findOne({ projectId: _id, userId: req.user._id }),
  ]);
  res.json({ project: serialize(p, { author: author ? cardUser(author) : null, myRating: mine?.value || 0 }) });
}));

// ---------- Count a view ----------
// One person = one view per project, ever. The owner's own visits are never counted.
// The unique index on (projectId, userId) makes this safe even if the request fires twice at once.
router.post('/:id/view', wrap(async (req, res) => {
  const _id = oid(req.params.id);
  const p = _id && (await col('projects').findOne({ _id }, { projection: { authorId: 1, title: 1, type: 1, views: 1 } }));
  if (!p) return res.status(404).json({ message: 'Project not found.' });
  if (String(p.authorId) === String(req.user._id)) return res.json({ views: p.views || 0, counted: false });

  let counted = false;
  try {
    const r = await col('views').updateOne(
      { projectId: _id, userId: req.user._id },
      { $setOnInsert: { createdAt: new Date() } },
      { upsert: true }
    );
    counted = r.upsertedCount === 1;
  } catch (e) {
    if (e.code !== 11000) throw e; // duplicate key = this person was already counted
  }

  let views = p.views || 0;
  if (counted) {
    const upd = await col('projects').findOneAndUpdate({ _id }, { $inc: { views: 1 } }, { returnDocument: 'after' });
    views = upd?.views ?? views + 1;
    await notify({
      userId: p.authorId, type: 'view', projectId: _id, from: req.user,
      message: `${req.user.name} just peeked at your ${p.type} "${p.title}". Someone is reading your work!`,
    });
  }
  res.json({ views, counted });
}));

// ---------- Create / update helpers ----------
function parseBody(b) {
  const title = clean(b.title, 150);
  const type = b.type === 'thesis' ? 'thesis' : 'project';
  const description = clean(b.description, 8000);
  const supervisor = clean(b.supervisor, 80);
  const tags = [...new Set(String(b.tags || '').split(',').map((t) => t.trim().toLowerCase().slice(0, 24)).filter(Boolean))].slice(0, 8);
  const links = {
    github: clean(b.github, 300), live: clean(b.live, 300), linkedin: clean(b.linkedin, 300), video: clean(b.video, 300),
  };
  if (title.length < 3) return { error: 'Give your work a title (at least 3 characters).' };
  if (description.length < 20) return { error: 'Write a description of at least 20 characters.' };
  for (const [k, v] of Object.entries(links)) if (v && !isUrl(v)) return { error: `The ${k} link must start with http:// or https://` };
  return { data: { title, type, description, supervisor, tags, links } };
}

// ---------- Create ----------
router.post('/', requireProfile, requireActive, fileFields, wrap(async (req, res) => {
  const fail = (msg) => { removeFiles(req.files); return res.status(400).json({ message: msg }); };
  const { error, data } = parseBody(req.body);
  if (error) return fail(error);
  const big = checkLimits(req.files);
  if (big) return fail(big);

  const u = req.user;
  const doc = {
    ...data,
    pdf: req.files?.pdf?.[0] ? { url: urlFor(req.files.pdf[0]), name: req.files.pdf[0].originalname } : null,
    videoFile: req.files?.video?.[0] ? urlFor(req.files.video[0]) : null,
    cover: req.files?.cover?.[0] ? urlFor(req.files.cover[0]) : null,
    authorId: u._id, authorName: u.name, authorDept: u.dept, authorBatch: u.batch, authorImage: u.image || null,
    ratingAvg: 0, ratingCount: 0, score: 0, commentCount: 0, views: 0,
    createdAt: new Date(), updatedAt: new Date(),
  };
  const r = await col('projects').insertOne(doc);
  res.status(201).json({ project: serialize({ ...doc, _id: r.insertedId }) });
}));

// ---------- Update (owner only) ----------
router.put('/:id', requireActive, fileFields, wrap(async (req, res) => {
  const fail = (code, msg) => { removeFiles(req.files); return res.status(code).json({ message: msg }); };
  const _id = oid(req.params.id);
  const p = _id && (await col('projects').findOne({ _id }));
  if (!p) return fail(404, 'Project not found.');
  if (String(p.authorId) !== String(req.user._id)) return fail(403, 'Only the owner can edit this.');
  const { error, data } = parseBody(req.body);
  if (error) return fail(400, error);
  const big = checkLimits(req.files);
  if (big) return fail(400, big);

  const $set = { ...data, updatedAt: new Date() };
  const f = req.files || {};
  if (f.pdf?.[0]) { removeByUrl(p.pdf?.url); $set.pdf = { url: urlFor(f.pdf[0]), name: f.pdf[0].originalname }; }
  else if (req.body.removePdf === 'true') { removeByUrl(p.pdf?.url); $set.pdf = null; }
  if (f.video?.[0]) { removeByUrl(p.videoFile); $set.videoFile = urlFor(f.video[0]); }
  else if (req.body.removeVideo === 'true') { removeByUrl(p.videoFile); $set.videoFile = null; }
  if (f.cover?.[0]) { removeByUrl(p.cover); $set.cover = urlFor(f.cover[0]); }
  else if (req.body.removeCover === 'true') { removeByUrl(p.cover); $set.cover = null; }

  await col('projects').updateOne({ _id }, { $set });
  res.json({ project: serialize({ ...p, ...$set }) });
}));

// ---------- Delete (owner or admin) ----------
router.delete('/:id', wrap(async (req, res) => {
  const _id = oid(req.params.id);
  const p = _id && (await col('projects').findOne({ _id }));
  if (!p) return res.status(404).json({ message: 'Project not found.' });
  const isOwner = String(p.authorId) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) return res.status(403).json({ message: 'You cannot delete this.' });

  removeByUrl(p.pdf?.url); removeByUrl(p.videoFile); removeByUrl(p.cover);
  await Promise.all([
    col('projects').deleteOne({ _id }),
    col('ratings').deleteMany({ projectId: _id }),
    col('views').deleteMany({ projectId: _id }),
    col('comments').deleteMany({ projectId: _id }),
    col('notifications').deleteMany({ projectId: _id }),
  ]);
  if (isAdmin && !isOwner) {
    await notify({ userId: p.authorId, type: 'admin', message: `An admin removed your ${p.type} "${p.title}".`, from: req.user });
  }
  res.json({ ok: true });
}));

// ---------- Rate (1-5 stars) ----------
router.post('/:id/rate', requireProfile, requireActive, wrap(async (req, res) => {
  const _id = oid(req.params.id);
  const value = parseInt(req.body.value);
  if (!(value >= 1 && value <= 5)) return res.status(400).json({ message: 'Rating must be 1 to 5 stars.' });
  const p = _id && (await col('projects').findOne({ _id }));
  if (!p) return res.status(404).json({ message: 'Project not found.' });
  if (String(p.authorId) === String(req.user._id)) return res.status(400).json({ message: 'You cannot rate your own work.' });

  const before = await col('ratings').findOneAndUpdate(
    { projectId: _id, userId: req.user._id },
    { $set: { value, updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } },
    { upsert: true, returnDocument: 'before' }
  );
  const [agg] = await col('ratings').aggregate([
    { $match: { projectId: _id } },
    { $group: { _id: null, avg: { $avg: '$value' }, count: { $sum: 1 } } },
  ]).toArray();
  const ratingAvg = Math.round(agg.avg * 100) / 100;
  const ratingCount = agg.count;
  const score = (ratingCount * ratingAvg + 3 * 3) / (ratingCount + 3); // weighted so one 5-star vote doesn't win
  await col('projects').updateOne({ _id }, { $set: { ratingAvg, ratingCount, score } });

  if (!before || before.value !== value) {
    await notify({
      userId: p.authorId, type: 'rating', projectId: _id, from: req.user,
      message: `${req.user.name} rated "${p.title}" ${value} star${value > 1 ? 's' : ''}.`,
    });
  }
  res.json({ ratingAvg, ratingCount, myRating: value });
}));

module.exports = router;
