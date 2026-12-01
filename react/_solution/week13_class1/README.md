# Week 13 class 1: answer key

Week 12's app (`../week12_class2`: search, Delete, the Add modal, a login) plus a chart:

- `src/DecadeChart.jsx`: props `stats`, `error`, `search`. Registers the Chart.js pieces, reshapes the API's
  `[ { decade, count } ]` into Chart.js's `{ labels, datasets }` (`toChartData`), and shows four states: error,
  loading (`stats === null`), empty (`[]`) and the bar chart
- `src/App.jsx`: `stats` and `statsError` in state, a second `useEffect` on `[search]` that fetches
  `GET /api/stats/decades?title=`, `handleSearch` resets to loading only for a new search, and
  `<DecadeChart ... />` under the error alert. Changes are marked `WEEK 13`
- `package.json`: `chart.js` and `react-chartjs-2`

The API is `nodejs/week13/_solution/class1`. Run both (stop your own servers first):

```bash
docker compose exec node node week13/_solution/class1/server.js
docker compose exec -w /app/_solution/week13_class1 react npm install
docker compose exec -w /app/_solution/week13_class1 react npm run dev
```
