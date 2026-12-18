const bcrypt = require('bcryptjs');
const { col } = require('../db');

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAILS || '').split(',')[0]?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email) return;
  const existing = await col('users').findOne({ email });
  if (existing) {
    if (existing.role !== 'admin') await col('users').updateOne({ _id: existing._id }, { $set: { role: 'admin' } });
    return;
  }
  if (!password) return;
  await col('users').insertOne({
    name: 'Admin',
    email,
    passwordHash: await bcrypt.hash(password, 12),
    provider: 'password',
    dept: 'Administration',
    batch: '-',
    image: null,
    bio: '',
    linkedin: '',
    github: '',
    website: '',
    role: 'admin',
    banned: false,
    restrictedUntil: null,
    profileComplete: true,
    createdAt: new Date(),
    lastLoginAt: null,
  });
  console.log(`Admin account created: ${email}`);
}

module.exports = { seedAdmin };
