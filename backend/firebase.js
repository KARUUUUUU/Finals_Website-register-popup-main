// Firebase Admin / Firestore connection shared by the server and scripts.
//
// Credentials, in order of preference:
//   1. FIREBASE_SERVICE_ACCOUNT_PATH – path to the service-account JSON key
//   2. GOOGLE_APPLICATION_CREDENTIALS – standard Google env var (same JSON key)
const path = require('path');
const admin = require('firebase-admin');
require('dotenv').config({ path: path.join(__dirname, '.env') });

if (!admin.apps.length) {
  const keyPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  if (keyPath) {
    const serviceAccount = require(path.resolve(__dirname, keyPath));
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  } else {
    admin.initializeApp({ credential: admin.credential.applicationDefault() });
  }
}

const db = admin.firestore();
db.settings({ ignoreUndefinedProperties: true });

// Turn a Firestore document into the JSON shape the frontend already expects
// (Mongo-style `_id`, Timestamps as ISO strings).
function toJSON(doc) {
  const data = doc.data();
  for (const [key, value] of Object.entries(data)) {
    if (value instanceof admin.firestore.Timestamp) data[key] = value.toDate().toISOString();
  }
  return { _id: doc.id, ...data };
}

module.exports = { admin, db, toJSON, FieldValue: admin.firestore.FieldValue };
