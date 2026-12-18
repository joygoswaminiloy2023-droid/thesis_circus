// One-time cleanup: older versions counted views twice and counted owners.
// Those old numbers cannot be repaired (nobody recorded who viewed), so this resets every project to 0
// and clears the new per-person view log. Run once:  npm run reset-views
require('dotenv').config();
const { MongoClient } = require('mongodb');

(async () => {
  const client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  const db = client.db(process.env.DB_NAME);
  const a = await db.collection('projects').updateMany({}, { $set: { views: 0 } });
  const b = await db.collection('views').deleteMany({});
  console.log(`Reset views on ${a.modifiedCount} projects, cleared ${b.deletedCount} view records.`);
  await client.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
