# Week 13 class 2: answer key

Class 1's app (`../week13_class1`: the chart) plus a Theaters page with a map and the weather:

- `src/TheaterMap.jsx`: props `theaters`, `selectedId`, `onSelect`. A Leaflet `MapContainer` (with a height!),
  OpenStreetMap tiles with their attribution, a `CircleMarker` per theater, and `FitToTheaters` (`useMap` +
  `fitBounds`) so the view follows the data
- `src/TheatersPage.jsx` (given in class): fetches `GET /api/theaters/states` (the dropdown) and
  `GET /api/theaters?state=MN` (the dots), and on a click `GET /api/weather?lat=..&lng=..`
- `src/App.jsx`: `view` (`'movies'` or `'theaters'`), two nav buttons, and the Movies page wrapped in
  `{view === 'movies' && (<> ... </>)}`
- `package.json`: `leaflet` and `react-leaflet` (and class 1's `chart.js`, `react-chartjs-2`)

The API is `nodejs/week13/_solution/class2`. Run both (stop your own servers first):

```bash
docker compose exec node node week13/_solution/class2/server.js
docker compose exec -w /app/_solution/week13_class2 react npm install
docker compose exec -w /app/_solution/week13_class2 react npm run dev
```

The weather is live from Open-Meteo, so the numbers change; with no internet the card shows the API's 502 message.
