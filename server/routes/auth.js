const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { OAuth2Client } = require('google-auth-library');
const { col } = require('../db');
const { requireAuth, signToken } = require('../middleware/auth');
const { notify } = require('../utils/realtime');
const { upload, urlFor, removeByUrl, removeFiles, checkLimits } = require('../utils/upload');
const { wrap, clean, isUrl, PASS_RE, PASS_MSG, isAdminEmail, publicUser, isComplete } = require('../utils/helpers');

const gclient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const WELCOME = 'Welcome to the circus! Notifications work: you will get a ping here whenever someone views, rates or comments on your work.';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// ---------- Register (email + password) ----------
router.post('/register', upload.single('image'), wrap(async (req, res) => {
  const fail = (msg) => { removeFiles(req.file ? [req.file] : null); return res.status(400).json({ message: msg }); };

  const name = clean(req.body.name, 60);
  const email = clean(req.body.email, 120).toLowerCase();
  const dept = clean(req.body.dept, 60);
  const batch = clean(req.body.batch, 20);
  const password = String(req.body.password || '');

  if (name.length < 2) return fail('Enter your full name.');
  if (!EMAIL_RE.test(email)) return fail('Enter a valid email address.');
  if (!dept) return fail('Choose your department.');
  if (!batch) return fail('Enter your batch.');
  if (!PASS_RE.test(password)) return fail(PASS_MSG);
  const big = checkLimits(req.file ? [req.file] : null);
  if (big) return fail(big);
  if (await col('users').findOne({ email })) return fail('An account with this email already exists. Sign in instead.');

  const user = {
    name, email, dept, batch,
    passwordHash: await bcrypt.hash(password, 12),
    provider: 'password',
    image: req.file ? urlFor(req.file) : null,
    bio: '', linkedin: '', github: '', website: '',
    role: isAdminEmail(email) ? 'admin' : 'student',
    banned: false, restrictedUntil: null,
    profileComplete: true,
    createdAt: new Date(), lastLoginAt: new Date(),
  };
  const r = await col('users').insertOne(user);
  user._id = r.insertedId;
  await notify({ userId: user._id, type: 'welcome', message: WELCOME });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
}));

// ---------- Login ----------
router.post('/login', wrap(async (req, res) => {
  const email = clean(req.body.email, 120).toLowerCase();
  const password = String(req.body.password || '');
  const user = await col('users').findOne({ email });
  if (!user) return res.status(401).json({ message: 'Wrong email or password.' });
  if (!user.passwordHash) return res.status(400).json({ message: 'This account uses Google sign-in. Use the Google button.' });
  if (!(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ message: 'Wrong email or password.' });
  if (user.banned) return res.status(403).json({ code: 'BANNED', message: user.banReason ? `Your account is banned: ${user.banReason}` : 'Your account has been banned.' });

  const $set = { lastLoginAt: new Date() };
  if (isAdminEmail(email) && user.role !== 'admin') $set.role = 'admin';
  await col('users').updateOne({ _id: user._id }, { $set });
  Object.assign(user, $set);
  res.json({ token: signToken(user), user: publicUser(user) });
}));

// ---------- Google sign-in (ID token verified on the server) ----------
router.post('/google', wrap(async (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID) return res.status(500).json({ message: 'Google sign-in is not configured on the server.' });
  let payload;
  try {
    const ticket = await gclient.verifyIdToken({ idToken: String(req.body.credential || ''), audience: process.env.GOOGLE_CLIENT_ID });
    payload = ticket.getPayload();
  } catch {
    return res.status(401).json({ message: 'Google sign-in failed. Try again.' });
  }
  if (!payload?.email || !payload.email_verified) return res.status(401).json({ message: 'Your Google email is not verified.' });

  const email = payload.email.toLowerCase();
  let user = await col('users').findOne({ email });
  if (user?.banned) return res.status(403).json({ code: 'BANNED', message: user.banReason ? `Your account is banned: ${user.banReason}` : 'Your account has been banned.' });

  if (!user) {
    user = {
      name: clean(payload.name || email.split('@')[0], 60),
      email, provider: 'google',
      dept: '', batch: '', image: payload.picture || null,
      bio: '', linkedin: '', github: '', website: '',
      role: isAdminEmail(email) ? 'admin' : 'student',
      banned: false, restrictedUntil: null, profileComplete: false,
      createdAt: new Date(), lastLoginAt: new Date(),
    };
    const r = await col('users').insertOne(user);
    user._id = r.insertedId;
    await notify({ userId: user._id, type: 'welcome', message: WELCOME });
  } else {
    const $set = { lastLoginAt: new Date() };
    if (isAdminEmail(email) && user.role !== 'admin') $set.role = 'admin';
    if (!user.image && payload.picture) $set.image = payload.picture;
    await col('users').updateOne({ _id: user._id }, { $set });
    Object.assign(user, $set);
  }
  res.json({ token: signToken(user), user: publicUser(user) });
}));

// ---------- Current user ----------
router.get('/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));

// ---------- Update profile (also used to complete a Google profile) ----------
router.put('/me', requireAuth, upload.single('image'), wrap(async (req, res) => {
  const fail = (msg) => { removeFiles(req.file ? [req.file] : null); return res.status(400).json({ message: msg }); };
  const b = req.body;
  const name = clean(b.name, 60);
  const dept = clean(b.dept, 60);
  const batch = clean(b.batch, 20);
  const bio = clean(b.bio, 300);
  const links = { linkedin: clean(b.linkedin, 300), github: clean(b.github, 300), website: clean(b.website, 300) };

  if (name.length < 2) return fail('Enter your full name.');
  if (!dept) return fail('Choose your department.');
  if (!batch) return fail('Enter your batch.');
  for (const [k, v] of Object.entries(links)) if (v && !isUrl(v)) return fail(`The ${k} link must start with http:// or https://`);
  const big = checkLimits(req.file ? [req.file] : null);
  if (big) return fail(big);

  const $set = { name, dept, batch, bio, ...links };
  if (req.file) {
    removeByUrl(req.user.image);
    $set.image = urlFor(req.file);
  } else if (b.removeImage === 'true') {
    removeByUrl(req.user.image);
    $set.image = null;
  }
  $set.profileComplete = isComplete({ ...req.user, ...$set });

  await col('users').updateOne({ _id: req.user._id }, { $set });
  const updated = { ...req.user, ...$set };

  // keep the author info on their projects and comments fresh
  await col('projects').updateMany({ authorId: req.user._id }, {
    $set: { authorName: name, authorDept: dept, authorBatch: batch, authorImage: updated.image || null },
  });
  await col('comments').updateMany({ userId: req.user._id }, { $set: { userName: name, userImage: updated.image || null } });

  res.json({ user: publicUser(updated) });
}));

module.exports = router;
