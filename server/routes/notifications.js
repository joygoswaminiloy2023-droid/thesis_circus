const router = require('express').Router();
const { col, oid } = require('../db');
const { requireAuth } = require('../middleware/auth');
const { serializeNotification } = require('../utils/realtime');
const { wrap } = require('../utils/helpers');

router.use(requireAuth);

router.get('/', wrap(async (req, res) => {
  const limit = Math.min(100, parseInt(req.query.limit) || 40);
  const [items, unread] = await Promise.all([
    col('notifications').find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(limit).toArray(),
    col('notifications').countDocuments({ userId: req.user._id, read: false }),
  ]);
  res.json({ items: items.map(serializeNotification), unread });
}));

router.post('/read-all', wrap(async (req, res) => {
  await col('notifications').updateMany({ userId: req.user._id, read: false }, { $set: { read: true } });
  res.json({ ok: true });
}));

router.post('/:id/read', wrap(async (req, res) => {
  const _id = oid(req.params.id);
  if (_id) await col('notifications').updateOne({ _id, userId: req.user._id }, { $set: { read: true } });
  res.json({ ok: true });
}));

module.exports = router;
