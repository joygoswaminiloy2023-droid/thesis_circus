const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const clean = (v, max = 200) => String(v ?? '').trim().slice(0, max);

const isUrl = (v) => {
  try {
    const u = new URL(v);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
};

const escapeRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const PASS_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{7,}$/;
const PASS_MSG = 'Password needs at least 7 characters with an uppercase letter, a lowercase letter, a number and a special character.';

const adminEmails = () =>
  (process.env.ADMIN_EMAILS || '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);
const isAdminEmail = (email) => adminEmails().includes(String(email).toLowerCase());

function publicUser(u) {
  if (!u) return null;
  const active = u.restrictedUntil && new Date(u.restrictedUntil) > new Date();
  return {
    id: String(u._id),
    name: u.name,
    email: u.email,
    dept: u.dept || '',
    batch: u.batch || '',
    image: u.image || null,
    bio: u.bio || '',
    linkedin: u.linkedin || '',
    github: u.github || '',
    website: u.website || '',
    role: u.role || 'student',
    provider: u.provider || 'password',
    profileComplete: !!u.profileComplete,
    restrictedUntil: active ? u.restrictedUntil : null,
    createdAt: u.createdAt,
  };
}

// Safe view of a profile for other students
function cardUser(u) {
  return {
    id: String(u._id),
    name: u.name,
    dept: u.dept || '',
    batch: u.batch || '',
    image: u.image || null,
    bio: u.bio || '',
    linkedin: u.linkedin || '',
    github: u.github || '',
    website: u.website || '',
    createdAt: u.createdAt,
  };
}

const isComplete = (u) => !!(u.name && u.email && u.dept && u.batch);

module.exports = { wrap, clean, isUrl, escapeRx, PASS_RE, PASS_MSG, isAdminEmail, publicUser, cardUser, isComplete };
