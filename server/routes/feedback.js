const router = require('express').Router();
const { col } = require('../db');
const { wrap, clean } = require('../utils/helpers');
const { requireAuth } = require('../middleware/auth');

const MOODS = ['love', 'nice', 'meh', 'annoyed', 'bug'];

// Feedback is tied to the authenticated account; identity is never accepted from the browser.
router.post('/', requireAuth, wrap(async (req, res) => {
  const message = clean(req.body.message, 2000);
  if (message.length < 5) return res.status(400).json({ message: 'Write a little more so we can actually help.' });
  if (clean(req.body.website, 50)) return res.json({ ok: true }); // honeypot

  const who = req.user;
  const doc = {
    name: clean(who.name, 60) || 'Student',
    email: clean(who.email, 120).toLowerCase(),
    mood: MOODS.includes(req.body.mood) ? req.body.mood : '',
    message,
    page: clean(req.body.page, 200),
    userId: who._id,
    createdAt: new Date(),
  };
  await col('feedback').insertOne(doc);
  res.status(201).json({
    ok: true,
    message: 'Your feedback has been saved. The admin team can now view it in the admin panel. Thank you!',
  });
}));

module.exports = router;
