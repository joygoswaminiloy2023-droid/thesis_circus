const router = require('express').Router();
const { col, oid } = require('../db');
const { requireAuth, requireProfile, requireActive } = require('../middleware/auth');
const { notify } = require('../utils/realtime');
const { wrap, clean } = require('../utils/helpers');

router.use(requireAuth);

const REACTIONS = ['❤️', '👍', '🔥', '😂', '👏', '🙏', '😢'];

const serialize = (c) => ({
  id: String(c._id),
  projectId: String(c.projectId),
  userId: String(c.userId),
  userName: c.userName,
  userImage: c.userImage || null,
  text: c.text,
  reply: c.reply || null,
  createdAt: c.createdAt,
});

router.get('/project/:pid', wrap(async (req, res) => {
  const projectId = oid(req.params.pid);
  if (!projectId) return res.json({ items: [] });
  const items = await col('comments').find({ projectId }).sort({ createdAt: -1 }).limit(200).toArray();
  res.json({ items: items.map(serialize) });
}));

// New comment -> only the project owner is notified (live)
router.post('/project/:pid', requireProfile, requireActive, wrap(async (req, res) => {
  const projectId = oid(req.params.pid);
  const text = clean(req.body.text, 1000);
  if (!text) return res.status(400).json({ message: 'Write something before posting.' });
  const p = projectId && (await col('projects').findOne({ _id: projectId }));
  if (!p) return res.status(404).json({ message: 'Project not found.' });

  const doc = {
    projectId, userId: req.user._id, userName: req.user.name, userImage: req.user.image || null,
    text, reply: null, createdAt: new Date(),
  };
  const r = await col('comments').insertOne(doc);
  await col('projects').updateOne({ _id: projectId }, { $inc: { commentCount: 1 } });

  if (String(p.authorId) !== String(req.user._id)) {
    await notify({
      userId: p.authorId, type: 'comment', projectId, from: req.user,
      message: `${req.user.name} commented on "${p.title}": ${text.length > 80 ? text.slice(0, 80) + '...' : text}`,
    });
  }
  res.status(201).json({ comment: serialize({ ...doc, _id: r.insertedId }) });
}));

// Owner replies / reacts -> only that commenter is notified (live)
router.post('/:cid/reply', requireActive, wrap(async (req, res) => {
  const _id = oid(req.params.cid);
  const c = _id && (await col('comments').findOne({ _id }));
  if (!c) return res.status(404).json({ message: 'Comment not found.' });
  const p = await col('projects').findOne({ _id: c.projectId });
  if (!p) return res.status(404).json({ message: 'Project not found.' });
  if (String(p.authorId) !== String(req.user._id)) return res.status(403).json({ message: 'Only the project owner can reply.' });

  const text = clean(req.body.text, 600);
  const reaction = REACTIONS.includes(req.body.reaction) ? req.body.reaction : null;
  if (!text && !reaction) return res.status(400).json({ message: 'Add a reply or pick a reaction.' });

  const reply = { text, reaction, at: new Date() };
  await col('comments').updateOne({ _id }, { $set: { reply } });

  if (String(c.userId) !== String(req.user._id)) {
    const what = text && reaction ? `replied ${reaction} to` : text ? 'replied to' : `reacted ${reaction} to`;
    await notify({
      userId: c.userId, type: 'reply', projectId: p._id, from: req.user,
      message: `${req.user.name} ${what} your comment on "${p.title}".`,
    });
  }
  res.json({ comment: serialize({ ...c, reply }) });
}));

// Delete: comment author, project owner or admin
router.delete('/:cid', wrap(async (req, res) => {
  const _id = oid(req.params.cid);
  const c = _id && (await col('comments').findOne({ _id }));
  if (!c) return res.status(404).json({ message: 'Comment not found.' });
  const p = await col('projects').findOne({ _id: c.projectId });
  const allowed =
    String(c.userId) === String(req.user._id) ||
    (p && String(p.authorId) === String(req.user._id)) ||
    req.user.role === 'admin';
  if (!allowed) return res.status(403).json({ message: 'You cannot delete this comment.' });
  await col('comments').deleteOne({ _id });
  if (p) await col('projects').updateOne({ _id: p._id, commentCount: { $gt: 0 } }, { $inc: { commentCount: -1 } });
  res.json({ ok: true });
}));

module.exports = router;
