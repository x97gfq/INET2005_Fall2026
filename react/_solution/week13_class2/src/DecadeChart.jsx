import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip } from 'chart.js'

// Chart.js only ships the pieces you register: bars, a category x axis, a number y axis, the hover tooltip.
// Forget one and the console says something like: "category" is not a registered scale.
ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip)

// Week 13 class 1: movies per decade, for whatever the search box last searched.
// This component never fetches. App fetches; this one gets the result as props and draws it.
//
// Props:
//   stats  - null while the request is on its way, then the API's array: [ { decade: 1930, count: 1 }, ... ]
//   error  - '' or a message: the request failed
//   search - what was searched (for the title)

// Our API's shape -> Chart.js's shape. Chart.js wants two parallel arrays: labels (the x axis) and
// datasets[0].data (the bar heights), in the same order. The API doesn't know or care about Chart.js.
function toChartData(stats) {
  return {
    labels: stats.map((s) => `${s.decade}s`),          // 1930 -> "1930s"
    datasets: [{
      label: 'Movies',                                  // the tooltip says "Movies: 48"
      data: stats.map((s) => s.count),
      backgroundColor: '#0b7ea3',                       // one series: one colour, and no legend
      borderRadius: 4,                                  // rounded tops...
      borderSkipped: 'start',                           // ...but square where the bar meets the axis
    }],
  }
}

const options = {
  maintainAspectRatio: false,                           // fill the 240px-high box below, whatever its width
  scales: {
    x: { grid: { display: false } },                    // keep the grid quiet: the bars are the point
    y: { beginAtZero: true, ticks: { precision: 0 } },  // a bar must start at 0; no "2.5 movies"
  },
}

export default function DecadeChart({ stats, error, search }) {
  const title = search ? `Movies per decade: titles containing "${search}"` : 'Movies per decade: every movie'

  // Four states, checked in this order. The first render happens BEFORE any data arrives.
  let body
  if (error) {
    body = <div className="alert alert-warning m-0">No chart: {error}</div>
  } else if (stats === null) {
    body = (
      <div className="d-flex align-items-center gap-2 text-muted" style={{ height: 240 }}>
        <div className="spinner-border spinner-border-sm" role="status" /> Loading the chart...
      </div>
    )
  } else if (stats.length === 0) {
    body = <p className="text-muted m-0">No movies match, so there is nothing to chart.</p>  // empty is not an error
  } else {
    const total = stats.reduce((sum, s) => sum + s.count, 0)
    body = (
      <>
        <div style={{ height: 240 }}>
          <Bar data={toChartData(stats)} options={options} role="img" aria-label={`${title}. ${total} movies.`} />
        </div>
        <p className="text-muted small mt-2 mb-0">{total} movies in {stats.length} decades</p>
      </>
    )
  }

  return (
    <section className="card mb-3">
      <div className="card-body">
        <h2 className="h6 card-title">{title}</h2>
        {body}
      </div>
    </section>
  )
}
