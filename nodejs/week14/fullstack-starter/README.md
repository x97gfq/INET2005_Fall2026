# Full-Stack Starter: MongoDB + Express + React + Node

The smallest full-stack (MERN) app we could make: one MongoDB collection (`contacts`), an Express API
with six routes, and a React page that lists the contacts. There's no login, no logging and no validation
library, on purpose. It's a starting point for your final project: copy it, rename things, and build.

```
browser ──► web (Vite + React)  ──/api/...──►  api (Express)  ──►  mongo (MongoDB)
            localhost:5173          proxy       localhost:3001      localhost:27017
```

## Run it

You need Docker Desktop. Nothing else: Node runs inside the containers.

```powershell
Copy-Item api/.env.example api/.env    # once: the API's settings
docker compose up                      # all three containers. Ctrl+C stops them
```

Then open **http://localhost:5173**. The first start takes a minute while `npm install` runs.

| Command | What it does |
|---|---|
| `docker compose up` | Start everything. Leave this terminal open: the logs from all three show here |
| `docker compose down` | Stop and remove the containers. Your data stays |
| `docker compose down -v` | Also delete the database. Next `up` seeds the five contacts again |
| `docker compose logs api` | Only the API's output |

"Port is already allocated"? Something else is using 27017, 3001 or 5173, most likely the
INET2005 course stack. Run `docker compose down` in the course folder first.

## What's in it

```
docker-compose.yml        the three containers: mongo, api, web
mongo-init/01_contacts.js seeds the contacts collection the first time mongo starts
api/
  server.js               the whole API: six routes, each with the SQL it would be in MySQL
  .env.example            settings: copy to .env (never commit .env)
  requests.http           every route, ready to send (VS Code REST Client extension)
web/
  vite.config.js          the /api proxy: the browser talks to 5173 only
  src/App.jsx             useEffect + fetch('/api/contacts') -> a table
```

## The API

| Verb and path | Does | MongoDB | SQL (if it were MySQL) | Answers |
|---|---|---|---|---|
| `GET /api/contacts` | list them all | `find()` | `SELECT * FROM contacts` | 200 + array |
| `GET /api/contacts/:id` | get one | `findOne({ _id })` | `SELECT * ... WHERE id = ?` | 200, or 404 |
| `POST /api/contacts` | add one | `insertOne(doc)` | `INSERT INTO contacts ... VALUES (?, ?, ?, ?)` | 201 + the new contact |
| `PUT /api/contacts/:id` | replace one | `replaceOne({ _id }, doc)` | `UPDATE contacts SET (every column) WHERE id = ?` | 200, or 404 |
| `PATCH /api/contacts/:id` | change some fields | `findOneAndUpdate({ _id }, { $set })` | `UPDATE contacts SET (some columns) WHERE id = ?` | 200, or 404 |
| `DELETE /api/contacts/:id` | delete one | `deleteOne({ _id })` | `DELETE FROM contacts WHERE id = ?` | 204, or 404 |

Try them all: open `api/requests.http` and click **Send Request** above each one, top to bottom.

## Make it yours

1. Pick your collection: `contacts` becomes `recipes`, `games`, `bookings`...
2. `mongo-init/01_contacts.js`: your database name and some sample documents. Then `docker compose down -v`
   and `up` so it seeds again.
3. `api/.env`: `DB_NAME`, and the same in `.env.example`.
4. `api/server.js`: the collection name, the paths (`/api/recipes`), and `FIELDS` (your fields).
5. `api/requests.http`: the new paths and bodies. Send them all before you touch React.
6. `web/src/App.jsx`: fetch your path, show your fields.
7. Then add what your project needs: a form (POST), edit and delete buttons, a login, more collections.

## Put it on GitHub

```powershell
git init -b main
git add .
git status                          # check: no .env and no node_modules in the list
git commit -m "Start from the full-stack starter"
```

On github.com: **New repository**, give it a name, and **don't** add a README, .gitignore or license
(this folder has them already). Then copy the two lines GitHub shows under "push an existing repository":

```powershell
git remote add origin https://github.com/YOUR-NAME/YOUR-REPO.git
git push -u origin main
```

From then on: change something, `git add .`, `git commit -m "what you did"`, `git push`.
