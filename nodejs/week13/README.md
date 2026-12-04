# Week 13: Charts and Maps

Data on its own rarely makes a point: a chart or a map does. This week we feed both from the API you already built.
The pattern is the one from all term: **fetch server-side, normalize the shape, pass it down as props, let the
component render.** Charts, maps and outside data are all fair game for your final project.

> **Assignment 5 (Final Project Proposal, 10%) is due the night of class 1.** A memo, one page at most: Project
> Title, Project Description, Technologies Used, Project Timeline, Challenges and Solutions. Need a day or two more?
> That's OK this time: just get it in. You may use Copilot to brainstorm, but check what it suggests and say in the
> memo that you used it (for example: *AI use: I used Microsoft Copilot to brainstorm feature ideas and possible
> challenges. I chose the project, checked the suggestions, and wrote this memo myself.*). Details in Brightspace.

| | Topic | You build |
|---|---|---|
| **Class 1** | **Assignment 5, then a chart from our own API.** The proposal memo, due tonight. Which chart answers which question. MongoDB counts movies per decade with `$group`; React draws the counts with Chart.js. Our shape vs the library's shape. Loading, empty and error states | `GET /api/stats/decades` in `week13/api`; `DecadeChart.jsx` in your `react/app` |
| **Class 2** | **A map, and someone else's data.** 1,564 theaters with coordinates (GeoJSON is `[lng, lat]`!), a Leaflet map with OpenStreetMap tiles (no key), the map moved to fit the data. Then our API wraps a weather service: how to use outside data |  `GET /api/theaters`, `/api/theaters/states`, `/api/weather`; `TheaterMap.jsx` |
| **Class 3** | **JavaScript or TypeScript?** One extra topic: Vite's `react` and `react-ts` templates side by side, what TypeScript checks (and what it can't), then a typed component you break on purpose. Every file is in [class3/README.md](class3/README.md) | A throwaway `react/ts-demo` (your `react/app` doesn't change) |

Builds on [week 12](../week12/README.md). The API moves to a new folder, `nodejs/week13/api` (week 12's API, finished,
with this week's TODOs), so `git pull` never collides with what you typed in `week12/api`. The app is still **your**
`react/app`. Slides: `slides/nodejs_week13.pptx`.

## Before class

Run these from the **repo root**, where `docker-compose.yml` lives:

```bash
git pull
docker compose up -d
docker compose ps
```

The API needs your login secret: `.env` is git-ignored, so `git pull` didn't bring one. Copy week 12's (once):

```bash
docker compose exec node pkill -f api/server.js                  # stop the week 12 API, if it's running
docker compose exec node cp week12/api/.env week13/api/.env
```

No week 12 `.env` either? `cp week13/api/.env.example week13/api/.env`, then make a secret with the command inside it.

## Run the two halves

Two terminals, from the repo root:

```bash
# Terminal 1: the API, port 3001. Restarts itself on every save in week13/api (changed .env? type rs, Enter)
docker compose exec node npx -y nodemon -L --watch week13/api week13/api/server.js

# Terminal 2: the app (Vite reloads the page on save by itself)
docker compose exec -w /app/app react npm run dev    # http://localhost:5173
```

**A port is stuck?** (*Port 3001 is busy*, Vite on `5174`, or a change that does nothing)

```bash
docker compose exec node pkill -f api/server.js  # stop every API (and nodemon)
docker compose exec react pkill -f vite          # stop every Vite
docker compose restart node                      # still stuck? restart the container (or: restart react)
```

**Your app isn't at the end of week 12?** Copy week 12's answer key in (PowerShell):

```powershell
Copy-Item react\_solution\week12_class2\src\*.jsx react\app\src\
Copy-Item react\_solution\week12_class2\index.html react\app\
```

## Class 1: a chart

1. **API**: replace the `TODO (class 1)` in `api/server.js` with `GET /api/stats/decades` (a four-stage
   `aggregate`). Test it with `api/requests.http` 2-4.
2. **Install** Chart.js into your app (Ctrl+C Vite first, or use a third terminal):

   ```bash
   docker compose exec -w /app/app react npm install chart.js react-chartjs-2
   ```

3. **App**: a new `src/DecadeChart.jsx` (takes `stats`, `error`, `search` as props; four states), then a second
   `useEffect` in `App.jsx` that fetches the counts whenever `search` changes.

Answer keys: `nodejs/week13/_solution/class1/server.js`, `react/_solution/week13_class1`.

## Class 2: a map and a third-party service

1. **API**: replace the `TODO (class 2)` with `GET /api/theaters/states` and `GET /api/theaters?state=MN`.
   Test with `requests.http` 5-8.
2. **Install** Leaflet:

   ```bash
   docker compose exec -w /app/app react npm install leaflet react-leaflet
   ```

3. **App**: a new `src/TheaterMap.jsx` (with `FitToTheaters`), the given `TheatersPage.jsx`, and a Movies / Theaters
   switch in `App.jsx`:

   ```powershell
   Copy-Item react\_solution\week13_class2\src\TheatersPage.jsx react\app\src\
   ```

4. **API**: `GET /api/weather?lat=..&lng=..` asks Open-Meteo (no key) and answers in our shape. Test with
   `requests.http` 9-10, then click a dot.

Answer keys: `nodejs/week13/_solution/class2/server.js`, `react/_solution/week13_class2`.

## The API contract (new this week)

| Request | Answer |
|---|---|
| `GET /api/stats/decades` | `200` `[ { decade: 1890, count: 5 }, ... ]`: 13 decades, 23,500 movies, oldest first |
| `GET /api/stats/decades?title=star` | `200`, the same search as the list: 9 decades, 142 movies |
| `GET /api/stats/decades?title=zzzz` | `200` `[]`: it worked, and nothing matched (the app says so) |
| `GET /api/theaters/states` | `200` `[ { state: 'AK', count: 4 }, ... ]`: 52 rows, A to Z |
| `GET /api/theaters?state=MN` | `200`, 44 theaters: `{ id, street, city, state, lat, lng }` (lower case works too) |
| `GET /api/theaters?state=zz` | `200` `[]`: no theaters there |
| `GET /api/theaters?state=Minnesota` | `400` `{ error: "Pick a state: two letters, like MN." }` |
| `GET /api/weather?lat=44.85466&lng=-93.24565` | `200` `{ tempC, windKmh, time }` (live, from Open-Meteo) |
| `GET /api/weather?lat=44.85` | `400` `{ error: "lat (-90 to 90) and lng (-180 to 180) are required." }` |
| `GET /api/weather`, Open-Meteo down or too slow (5 s) | `502` `{ error: "The weather service is not answering. Try again in a minute." }` |

Week 12's routes are unchanged: `POST /api/login`, `GET /api/movies?title=`, and `POST` / `DELETE /api/movies`
(those two need `Authorization: Bearer <token>`). See [week 12's README](../week12/README.md) and its `requests.http`.

## Files

```
nodejs/week13/
├── api/                      the API: week 12's, finished. TODOs: the decades (class 1), theaters + weather (class 2)
│   ├── package.json          express, mongodb, dotenv, bcryptjs, jsonwebtoken (fetch is built into Node 22)
│   ├── .env.example          copy week 12's .env instead (it's git-ignored)
│   ├── add-user.js           given (from week 12): add a user you can log in as
│   ├── requests.http         this week's contract, runnable
│   └── server.js
└── _solution/
    ├── class1/server.js      + GET /api/stats/decades
    └── class2/server.js      + GET /api/theaters/states, /api/theaters, /api/weather
react/app/                    your app (git-ignored)
react/_solution/week13_class1/ end of class 1: + DecadeChart.jsx, the stats effect in App.jsx
react/_solution/week13_class2/ end of class 2: + TheaterMap.jsx, TheatersPage.jsx, the Movies / Theaters switch
```

Fell behind on the API? Copy `_solution/class1/server.js` (or `class2`) over `api/server.js`: it reads the same
`api/.env`. To run an answer key as it is: `docker compose exec node node week13/_solution/class2/server.js`.

## When something shows nothing

| You see | Most likely |
|---|---|
| The chart card is blank; the console says *"category" is not a registered scale* | A piece missing from `ChartJS.register(...)` |
| A flat chart, or none | The chart's box has no height (`style={{ height: 240 }}`) |
| No map at all, no error | The `MapContainer` has no height |
| Map tiles scattered over the page | `import 'leaflet/dist/leaflet.css'` is missing |
| Every dot in a line at the bottom of the world | `lat` and `lng` swapped |
| *The API answered 502* | The API isn't running (Vite's proxy can't reach it): start Terminal 1 |
| *Failed to resolve import "chart.js"* | `npm install` went into the wrong folder: use `-w /app/app`, then restart `npm run dev` |

## Clean up your test movies

Everything the week 13 API inserts is labelled `addedBy: 'week13'` (week 12's: `'week12'`). This removes both:

```bash
docker compose exec mongo mongosh sample_mflix --eval "db.movies.deleteMany({ addedBy: /^week1[23]$/ })"
```
