const router = require('express').Router();
const { col, oid } = require('../db');
const { requireAuth } = require('../middleware/auth');
const { wrap, cardUser } = require('../utils/helpers');

router.use(requireAuth);

// Public student profile + what they shared
router.get('/:id', wrap(async (req, res) => {
  const _id = oid(req.params.id);
  const u = _id && (await col('users').findOne({ _id }));
  if (!u || u.banned) return res.status(404).json({ message: 'Student not found.' });
  const projects = await col('projects').find({ authorId: _id }).sort({ createdAt: -1 }).limit(50).toArray();
  res.json({
    user: cardUser(u),
    projects: projects.map((p) => {
      const { _id: id, authorId, ...rest } = p;
      return { id: String(id), authorId: String(authorId), ...rest, description: (p.description || '').slice(0, 220) };
    }),
  });
}));

module.exports = router;
