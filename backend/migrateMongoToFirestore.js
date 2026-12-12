// One-time copy of the existing MongoDB data into Firestore.
// Run with: npm run migrate   (needs MONGO_URI and Firebase credentials in .env)
//
// MongoDB _ids are kept as Firestore document ids, so existing product links
// and the userId saved in the browser keep working after the switch.
// Safe to re-run: documents are overwritten, not duplicated.
const mongoose = require('mongoose');
const { db, admin } = require('./firebase');

// Mongo collection -> Firestore collection
const COLLECTIONS = [
  { from: 'users', to: 'users' },
  { from: 'products', to: 'products' },
  { from: 'cartitems', to: 'cartItems' }, // per-user cart (CartItem model)
  { from: 'carts', to: 'cartItems' },     // cart without a user (Cart model)
];

// Convert BSON values (ObjectId, Date, nested docs) to Firestore-friendly ones.
function convert(value) {
  if (value === null || value === undefined) return value;
  if (value instanceof mongoose.Types.ObjectId) return value.toHexString();
  if (value instanceof Date) return admin.firestore.Timestamp.fromDate(value);
  if (Array.isArray(value)) return value.map(convert);
  if (typeof value === 'object' && value._bsontype === 'Decimal128') return Number(value.toString());
  if (typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, convert(v)]));
  }
  return value;
}

async function migrate() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set in backend/.env');
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  const existing = new Set((await mongoose.connection.db.listCollections().toArray()).map((c) => c.name));

  for (const { from, to } of COLLECTIONS) {
    if (!existing.has(from)) {
      console.log(`- ${from}: not in MongoDB, skipped`);
      continue;
    }

    const writer = db.bulkWriter();
    let count = 0;
    for await (const raw of mongoose.connection.db.collection(from).find()) {
      const { _id, __v, ...rest } = raw;
      const data = convert(rest);
      if (to === 'users' && typeof data.email === 'string') data.email = data.email.trim().toLowerCase();
      if (to === 'cartItems') {
        data.userId = data.userId ?? null;
        data.size = data.size ?? null;
      }
      writer.set(db.collection(to).doc(_id.toString()), data);
      count++;
    }
    await writer.close();
    console.log(`- ${from} -> ${to}: ${count} documents`);
  }
}

migrate()
  .then(() => console.log('Migration complete'))
  .catch((err) => {
    console.error('Migration failed:', err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
