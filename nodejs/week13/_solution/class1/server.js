// Week 13: the API half of our MERN app, now feeding a chart and a map.
// The APP half is your React app in react/app. Two programs, two folders, two .env files;
// the only thing they share is the API contract (README.md, and requests.http to try it).
//
// ANSWER KEY, end of class 1: week 12's login, GET, POST, DELETE (requireAuth on POST and DELETE), plus
//   class 1: GET /api/stats/decades?title=   -> [ { decade, count } ]         (a $group pipeline: the chart)
//   class 2: still a TODO (theaters for the map, the weather)
// Run:  docker compose exec node node week13/_solution/class1/server.js   -> http://localhost:3001/api/movies

const path = require('path');
// The settings live in week13/api/.env (copy week12's). quiet: no "injecting env" line.
require('dotenv').config({ path: path.join(__dirname, '..', '..', 'api', '.env'), quiet: true });

const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Settings: from .env, or from docker-compose.yml (MONGO_URL), or a default.
const PORT = Number(process.env.PORT) || 3001;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'sample_mflix';

// The secret that signs every token. Anyone who has it can make a token for anyone, so it lives in .env
// (git-ignored), never in the code. No secret: refuse to start rather than sign with nothing.
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || JWT_SECRET.length < 32) {
  console.error('Set JWT_SECRET in week13/api/.env (32+ characters). Copy week 12\'s: see .env.example.');
  process.exit(1);
}

const client = new MongoClient(MONGO_URL);
const movies = client.db(DB_NAME).collection('movies');
const users = client.db(DB_NAME).collection('users');       // sample_mflix's users, plus the ones add-user.js adds

const app = express();
app.use(express.json({ limit: '10kb' })); // a JSON body becomes req.body

// Only the fields the app shows. Never send a whole document "just in case".
const FIELDS = { title: 1, year: 1, genres: 1, 'imdb.rating': 1 };

// requireAuth: middleware, like express.json(). It runs before the route and either calls next()
// (the route runs, with req.user) or answers 401 itself (the route never runs).
//   Authorization: Bearer <token>
function requireAuth(req, res, next) {
  const [scheme, token] = (req.get('Authorization') || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Log in first.' });
  }
  try {
    // verify checks the signature (made with OUR secret?) and the expiry. Either fails: it throws.
    req.user = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    next();
  } catch {
    res.status(401).json({ error: 'Your login has expired or is not valid. Log in again.' });
  }
}

// POST /api/login  { email, password } -> 200 { token, name } | 400 | 401 (one message for both)
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const user = await users.findOne({ email: email.trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Wrong email or password.' });
  }
  const token = jwt.sign({ sub: user._id.toString(), name: user.name }, JWT_SECRET, { expiresIn: '1h' });
  res.json({ token, name: user.name });
});

// WEEK 13: the title search, as a function, so the list and the chart count exactly the same movies.
// Escape regex characters so "(500)" means the text (500), not a regex group.
function titleFilter(req) {
  const title = String(req.query.title || '').trim();
  if (!title) return {};
  const safe = title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return { title: { $regex: safe, $options: 'i' } };
}

// GET /api/movies?title=star -> 200 [ { _id, title, year, genres, imdb } ]  (at most 20)
// Public: no token needed to look. Newest _id first, so a movie you just added is at the top.
app.get('/api/movies', async (req, res) => {
  const results = await movies.find(titleFilter(req)).project(FIELDS).sort({ _id: -1 }).limit(20).toArray();
  res.json(results);
});

// ---- Class 1: numbers for a chart ----

// GET /api/stats/decades?title=star -> 200 [ { decade: 1930, count: 1 }, ... ]  oldest first
// Every match, not 20: the database counts, and only the counts travel. Public, like GET /api/movies.
// Our shape, not the chart library's: { decade, count } says what the numbers ARE. React reshapes it for Chart.js.
app.get('/api/stats/decades', async (req, res) => {
  const stats = await movies.aggregate([
    // 1. Which movies: the same search as the list. 37 movies have a year like "1981è" (a string): skip them.
    { $match: { ...titleFilter(req), year: { $type: 'number' } } },
    // 2. One group per decade: 1987 - (1987 % 10) = 1980. count adds 1 for every movie in the group.
    { $group: { _id: { $subtract: ['$year', { $mod: ['$year', 10] }] }, count: { $sum: 1 } } },
    // 3. Oldest first, and rename _id to decade: the API's shape, decided here, once.
    { $sort: { _id: 1 } },
    { $project: { _id: 0, decade: '$_id', count: 1 } },
  ]).toArray();
  res.json(stats);
});

// TODO (class 2): records with coordinates, for a map. Next to movies and users:
//   const theaters = client.db(DB_NAME).collection('theaters');
//   GET /api/theaters/states       -> [ { state, count } ]  the same $group as the decades, on location.address.state
//   GET /api/theaters?state=MN     -> [ { id, street, city, state, lat, lng } ]   400 unless state is two letters
//   GET /api/weather?lat=..&lng=.. -> { tempC, windKmh, time }  our API asks Open-Meteo, the browser asks us

// The same rules as the React form. The form's checks are for the user; these are the real ones,
// because anyone can send a POST without our form (requests.http does).
function validateMovie(body) {
  const errors = {};
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const year = Number(body.year);
  const genres = body.genres === undefined ? [] : body.genres;
  const maxYear = new Date().getFullYear() + 5;

  if (!title) errors.title = 'Title is required.';
  else if (title.length > 200) errors.title = 'Title must be 200 characters or fewer.';

  if (!Number.isInteger(year) || year < 1888 || year > maxYear) {
    errors.year = `Year must be a whole number from 1888 to ${maxYear}.`;
  }

  if (!Array.isArray(genres) || genres.length > 5 ||
      !genres.every((g) => typeof g === 'string' && g.trim() && g.length <= 30)) {
    errors.genres = 'Genres must be a list of up to 5 short words.';
  }

  // Build the document from the fields we checked. Nothing else from the body gets in.
  const movie = { title, year, genres: Array.isArray(genres) ? genres.map((g) => g.trim()) : [], addedBy: 'week13' };
  return { errors, movie };
}

// POST /api/movies  { title, year, genres } -> 201 the new movie | 400 { errors } | 401 (requireAuth)
app.post('/api/movies', requireAuth, async (req, res) => {
  const { errors, movie } = validateMovie(req.body || {});
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }
  const result = await movies.insertOne(movie);
  res.status(201).json({ _id: result.insertedId, ...movie });
});

// DELETE /api/movies/:id -> 204 | 400 not an ObjectId | 404 no such movie | 401 (requireAuth)
app.delete('/api/movies/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'That is not a valid movie id.' });
  }
  const result = await movies.deleteOne({ _id: new ObjectId(id) });
  if (result.deletedCount === 0) {
    return res.status(404).json({ error: 'No movie with that id.' });
  }
  res.status(204).end();
});

// Anything else under /api: JSON, not Express's HTML page
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// A bad JSON body, or Mongo is down: JSON again, and the details stay in the terminal
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'The body is not valid JSON.' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

// Express 5 hands a listen error to this callback, so check it: without the check, a second copy
// prints "API on ..." even though the port is taken and the OLD copy is still answering.
app.listen(PORT, (err) => {
  if (err) {
    console.error(`Port ${PORT} is busy: an API is already running. Stop it first:`);
    console.error('  docker compose exec node pkill -f api/server.js   (then run this again)');
    process.exit(1);
  }
  console.log(`API on http://localhost:${PORT}/api/movies (database ${DB_NAME})`);
});
