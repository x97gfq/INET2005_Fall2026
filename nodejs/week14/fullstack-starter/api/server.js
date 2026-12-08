// The whole API: Express + MongoDB, six routes, one collection (contacts).
// Nothing else on purpose: no login, no logging, no validation library. Add those to YOUR project.
//
// Each route's comment shows the SQL that would do the same job in MySQL
// (a contacts table with id, first_name, last_name, email, phone).
//
// Run:  docker compose up        (from the folder with docker-compose.yml)
// Try:  requests.http in VS Code (REST Client extension), or http://localhost:3001/api/contacts

const path = require('path');

// Settings come from api/.env (copy .env.example to .env). quiet: no "injecting env" line.
// docker-compose.yml also sets MONGO_URL, and a value that's already set wins over .env.
require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true });

const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

const { PORT, MONGO_URL, DB_NAME } = process.env;
if (!PORT || !MONGO_URL || !DB_NAME) {
  console.error('Missing settings: copy api/.env.example to api/.env');
  process.exit(1);
}

const client = new MongoClient(MONGO_URL);
const contacts = client.db(DB_NAME).collection('contacts');

const app = express();
app.use(express.json()); // a JSON request body becomes req.body

// ---- two small helpers ----

// Only these fields go into the database, whatever else the request body holds.
// (SQL has the same idea: you list the columns in INSERT and UPDATE.)
const FIELDS = ['first_name', 'last_name', 'email', 'phone'];
function pick(body = {}) {
  const doc = {};
  for (const f of FIELDS) {
    if (body[f] !== undefined) doc[f] = String(body[f]);
  }
  return doc;
}

// MongoDB ids are 24 hex characters, not 1, 2, 3. Anything else can't match a contact.
function byId(id) {
  return ObjectId.isValid(id) ? { _id: new ObjectId(id) } : null;
}

// ---- the six routes ----

// GET /api/contacts            -> 200 and an array
// SQL: SELECT * FROM contacts ORDER BY last_name
app.get('/api/contacts', async (req, res) => {
  const list = await contacts.find().sort({ last_name: 1 }).toArray();
  res.json(list);
});

// GET /api/contacts/:id        -> 200 and one contact, or 404
// SQL: SELECT * FROM contacts WHERE id = ?
app.get('/api/contacts/:id', async (req, res) => {
  const filter = byId(req.params.id);
  const contact = filter && (await contacts.findOne(filter));
  if (!contact) return res.status(404).json({ error: 'Contact not found' });
  res.json(contact);
});

// POST /api/contacts           -> 201 and the new contact (with its new _id)
// SQL: INSERT INTO contacts (first_name, last_name, email, phone) VALUES (?, ?, ?, ?)
app.post('/api/contacts', async (req, res) => {
  const doc = pick(req.body);
  if (!doc.first_name || !doc.last_name) {
    return res.status(400).json({ error: 'first_name and last_name are required' });
  }
  const result = await contacts.insertOne(doc);
  res.status(201).json({ _id: result.insertedId, ...doc });
});

// PUT /api/contacts/:id        -> 200 and the whole new contact, or 404
// PUT replaces EVERYTHING: a field you leave out is gone.
// SQL: UPDATE contacts SET first_name = ?, last_name = ?, email = ?, phone = ? WHERE id = ?
app.put('/api/contacts/:id', async (req, res) => {
  const filter = byId(req.params.id);
  const doc = pick(req.body);
  if (!doc.first_name || !doc.last_name) {
    return res.status(400).json({ error: 'first_name and last_name are required' });
  }
  const result = filter && (await contacts.replaceOne(filter, doc));
  if (!result || result.matchedCount === 0) return res.status(404).json({ error: 'Contact not found' });
  res.json({ _id: req.params.id, ...doc });
});

// PATCH /api/contacts/:id      -> 200 and the updated contact, or 404
// PATCH changes ONLY the fields you send. Everything else stays.
// SQL: UPDATE contacts SET phone = ? WHERE id = ?        (only the columns that were sent)
app.patch('/api/contacts/:id', async (req, res) => {
  const filter = byId(req.params.id);
  const changes = pick(req.body);
  if (Object.keys(changes).length === 0) {
    return res.status(400).json({ error: 'Send at least one of: ' + FIELDS.join(', ') });
  }
  const updated = filter && (await contacts.findOneAndUpdate(filter, { $set: changes }, { returnDocument: 'after' }));
  if (!updated) return res.status(404).json({ error: 'Contact not found' });
  res.json(updated);
});

// DELETE /api/contacts/:id     -> 204 (no body), or 404
// SQL: DELETE FROM contacts WHERE id = ?
app.delete('/api/contacts/:id', async (req, res) => {
  const filter = byId(req.params.id);
  const result = filter && (await contacts.deleteOne(filter));
  if (!result || result.deletedCount === 0) return res.status(404).json({ error: 'Contact not found' });
  res.status(204).end();
});

app.listen(PORT, () => console.log(`API on http://localhost:${PORT}/api/contacts`));
