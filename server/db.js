const { MongoClient, ObjectId } = require('mongodb');

let db;

async function connectDB() {
  const client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  db = client.db(process.env.DB_NAME);
  await Promise.all([
    db.collection('users').createIndex({ email: 1 }, { unique: true }),
    db.collection('users').createIndex({ createdAt: -1 }),
    db.collection('projects').createIndex({ createdAt: -1 }),
    db.collection('projects').createIndex({ score: -1, ratingCount: -1 }),
    db.collection('projects').createIndex({ authorId: 1 }),
    db.collection('ratings').createIndex({ projectId: 1, userId: 1 }, { unique: true }),
    db.collection('comments').createIndex({ projectId: 1, createdAt: -1 }),
    db.collection('notifications').createIndex({ userId: 1, createdAt: -1 }),
    // one row per (project, person): this is what keeps "one person = one view" true
    db.collection('views').createIndex({ projectId: 1, userId: 1 }, { unique: true }),
    db.collection('feedback').createIndex({ createdAt: -1 }),
  ]);
  console.log(`MongoDB connected -> ${process.env.DB_NAME}`);
  return db;
}

const getDB = () => db;
const col = (name) => db.collection(name);
const oid = (id) => {
  try {
    return ObjectId.isValid(String(id)) ? new ObjectId(String(id)) : null;
  } catch {
    return null;
  }
};

module.exports = { connectDB, getDB, col, oid, ObjectId };
