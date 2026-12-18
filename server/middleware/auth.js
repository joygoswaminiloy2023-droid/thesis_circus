const jwt = require('jsonwebtoken');
const { col, oid } = require('../db');

async function resolveUser(req, allowQuery) {
  let token = null;
  const h = req.headers.authorization;
  if (h && h.startsWith('Bearer ')) token = h.slice(7);
  else if (allowQuery && req.query.token) token = String(req.query.token);
  if (!token) return { status: 401, body: { message: 'Please sign in to continue.', code: 'NO_TOKEN' } };

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return { status: 401, body: { message: 'Session expired. Please sign in again.', code: 'BAD_TOKEN' } };
  }
  const user = await col('users').findOne({ _id: oid(payload.id) });
  if (!user) return { status: 401, body: { message: 'Account not found.', code: 'NO_USER' } };
  if (user.banned) {
    return {
      status: 403,
      body: { message: user.banReason ? `Your account is banned: ${user.banReason}` : 'Your account has been banned.', code: 'BANNED' },
    };
  }
  return { user };
}

const make = (allowQuery) => async (req, res, next) => {
  try {
    const r = await resolveUser(req, allowQuery);
    if (r.status) return res.status(r.status).json(r.body);
    req.user = r.user;
    req.restricted = !!(r.user.restrictedUntil && new Date(r.user.restrictedUntil) > new Date());
  } catch (e) {
    return next(e);
  }
  next();
};

const requireAuth = make(false);
const requireAuthOrQuery = make(true);

const requireAdmin = (req, res, next) =>
  req.user?.role === 'admin' ? next() : res.status(403).json({ message: 'Admins only.', code: 'NOT_ADMIN' });

const requireProfile = (req, res, next) =>
  req.user?.profileComplete
    ? next()
    : res.status(403).json({ message: 'Complete your profile (name, department, batch, email) before doing this.', code: 'PROFILE_INCOMPLETE' });

const requireActive = (req, res, next) => {
  if (!req.restricted) return next();
  const until = new Date(req.user.restrictedUntil).toDateString();
  res.status(403).json({ message: `Your account is restricted until ${until}. You can browse but not post, rate or comment.`, code: 'RESTRICTED' });
};

const signToken = (user) => jwt.sign({ id: String(user._id) }, process.env.JWT_SECRET, { expiresIn: '7d' });

module.exports = { requireAuth, requireAuthOrQuery, requireAdmin, requireProfile, requireActive, signToken };
