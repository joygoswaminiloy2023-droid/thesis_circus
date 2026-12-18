require('dotenv').config();
const path = require('path');
const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');

for (const k of ['MONGODB_URI', 'DB_NAME', 'JWT_SECRET']) {
  if (!process.env[k]) { console.error(`Missing required environment variable: ${k}`); process.exit(1); }
}

const { connectDB, col, oid } = require('./db');
const { setIO } = require('./utils/realtime');
const { seedAdmin } = require('./utils/seed');
const { UPLOAD_DIR, RULES } = require('./utils/upload');
const { requireAuthOrQuery } = require('./middleware/auth');

const app = express();
const server = http.createServer(app);
// trailing slashes in CLIENT_URL used to break CORS and the socket handshake, so strip them
const CLIENTS = (process.env.CLIENT_URL || 'http://localhost:3000').split(',').map((s) => s.trim().replace(/\/+$/, '')).filter(Boolean);

app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' }, frameguard: false }));
app.use(cors({ origin: CLIENTS, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 1500, standardHeaders: true, legacyHeaders: false }));
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, message: { message: 'Too many attempts. Try again in a few minutes.' } }));
app.use('/api/auth/register', rateLimit({ windowMs: 60 * 60 * 1000, limit: 30, message: { message: 'Too many sign ups from this network. Try again later.' } }));

// Profile pictures are public so they can show anywhere
app.use('/uploads/avatars', express.static(path.join(UPLOAD_DIR, 'avatars'), { maxAge: '7d' }));

// Papers, videos and covers are protected: valid login token required (header or ?token=)
app.get('/api/files/:kind/:name', requireAuthOrQuery, (req, res) => {
  const ok = ['pdf', 'video', 'cover'].includes(req.params.kind) && Object.values(RULES).some((r) => r.folder === req.params.kind);
  if (!ok) return res.status(404).end();
  res.sendFile(path.join(UPLOAD_DIR, req.params.kind, path.basename(req.params.name)), (err) => {
    if (err && !res.headersSent) res.status(404).json({ message: 'File not found.' });
  });
});

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/comments', require('./routes/comments'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/feedback', rateLimit({ windowMs: 60 * 60 * 1000, limit: 12, message: { message: 'Too much feedback for one hour. Take a break, then tell us more.' } }), require('./routes/feedback'));

app.use('/api', (req, res) => res.status(404).json({ message: 'Route not found.' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err?.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: 'That file is too large.' });
  if (err?.name === 'MulterError' || /PDF|image|Video|Cover|Profile|Unexpected file/.test(err?.message || '')) {
    return res.status(400).json({ message: err.message });
  }
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server.' });
});

// ---------- Real-time ----------
const io = new Server(server, { cors: { origin: CLIENTS, credentials: true } });
setIO(io);
io.use(async (socket, next) => {
  try {
    const payload = jwt.verify(socket.handshake.auth?.token, process.env.JWT_SECRET);
    const u = await col('users').findOne({ _id: oid(payload.id) });
    if (!u || u.banned) return next(new Error('unauthorized'));
    socket.userId = String(u._id);
    next();
  } catch {
    next(new Error('unauthorized'));
  }
});
io.on('connection', (socket) => { socket.join(`user:${socket.userId}`); });

const PORT = process.env.PORT || 5000;
connectDB()
  .then(seedAdmin)
  .then(() => server.listen(PORT, () => console.log(`API + sockets running on http://localhost:${PORT}`)))
  .catch((e) => { console.error('Startup failed:', e.message); process.exit(1); });
