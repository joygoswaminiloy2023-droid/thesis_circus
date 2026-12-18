const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
const MB = 1024 * 1024;

const RULES = {
  image: { folder: 'avatars', mime: /^image\/(png|jpe?g|webp|gif)$/, max: 3 * MB, label: 'Profile image (PNG, JPG, WEBP) up to 3 MB' },
  cover: { folder: 'cover', mime: /^image\/(png|jpe?g|webp|gif)$/, max: 5 * MB, label: 'Cover image (PNG, JPG, WEBP) up to 5 MB' },
  pdf: { folder: 'pdf', mime: /^application\/pdf$/, max: 25 * MB, label: 'Paper must be a PDF up to 25 MB' },
  video: { folder: 'video', mime: /^video\/(mp4|webm|quicktime)$/, max: 150 * MB, label: 'Video (MP4, WEBM) up to 150 MB' },
};
Object.values(RULES).forEach((r) => fs.mkdirSync(path.join(UPLOAD_DIR, r.folder), { recursive: true }));

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(UPLOAD_DIR, RULES[file.fieldname].folder)),
  filename: (req, file, cb) =>
    cb(null, crypto.randomBytes(12).toString('hex') + path.extname(file.originalname).toLowerCase().slice(0, 8)),
});

const upload = multer({
  storage,
  limits: { fileSize: 150 * MB, files: 3 },
  fileFilter: (req, file, cb) => {
    const rule = RULES[file.fieldname];
    if (!rule) return cb(new Error('Unexpected file field.'));
    if (!rule.mime.test(file.mimetype)) return cb(new Error(rule.label));
    cb(null, true);
  },
});

const urlFor = (file) =>
  file.fieldname === 'image'
    ? `/uploads/avatars/${file.filename}`
    : `/api/files/${RULES[file.fieldname].folder}/${file.filename}`;

function removeByUrl(url) {
  if (!url || typeof url !== 'string' || url.startsWith('http')) return;
  const m = url.match(/^\/(?:uploads|api\/files)\/(avatars|cover|pdf|video)\/([\w.-]+)$/);
  if (!m) return;
  fs.unlink(path.join(UPLOAD_DIR, m[1], path.basename(m[2])), () => {});
}

const removeFiles = (files) => {
  if (!files) return;
  const list = Array.isArray(files) ? files : Object.values(files).flat();
  list.forEach((f) => fs.unlink(f.path, () => {}));
};

// Returns an error message when any uploaded file is over its own limit
function checkLimits(files) {
  const list = !files ? [] : Array.isArray(files) ? files : Object.values(files).flat();
  for (const f of list) {
    const rule = RULES[f.fieldname];
    if (rule && f.size > rule.max) return rule.label;
  }
  return null;
}

module.exports = { upload, urlFor, removeByUrl, removeFiles, checkLimits, UPLOAD_DIR, RULES };
