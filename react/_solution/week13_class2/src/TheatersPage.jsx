import { useEffect, useState } from 'react'
import TheaterMap from './TheaterMap.jsx'

// Week 13 class 2: the Theaters page. It does the fetching, and passes the results down:
//   the dropdown -> GET /api/theaters/states         [ { state, count } ]
//   the map      -> GET /api/theaters?state=MN       [ { id, street, city, state, lat, lng } ]
//   a click      -> GET /api/weather?lat=..&lng=..   { tempC, windKmh, time }  (our API asks Open-Meteo)
export default function TheatersPage() {
  const [states, setStates] = useState([])        // the dropdown's options
  const [state, setState] = useState('MN')        // the state we're showing
  const [theaters, setTheaters] = useState(null)  // null = loading, [] = none
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)  // the theater that was clicked
  const [weather, setWeather] = useState(null)    // null = loading (or nothing clicked yet)
  const [weatherError, setWeatherError] = useState('')

  // Once, after the first render: the list of states for the dropdown
  useEffect(() => {
    fetch('/api/theaters/states')
      .then((res) => {
        if (!res.ok) throw new Error(`The API answered ${res.status}`)
        return res.json()
      })
      .then((data) => setStates(data))
      .catch((err) => setError(err.message))
  }, [])

  // Every time the state changes: that state's theaters
  useEffect(() => {
    fetch(`/api/theaters?state=${encodeURIComponent(state)}`)
      .then((res) => {
        if (!res.ok) throw new Error(`The API answered ${res.status}`)
        return res.json()
      })
      .then((data) => setTheaters(data))
      .catch((err) => setError(err.message))
  }, [state])

  function handleStateChange(e) {
    setTheaters(null)   // a new request: back to "loading"
    setSelected(null)
    setError('')
    setState(e.target.value)
  }

  // A click on a dot: an event, so we fetch right here (no useEffect needed)
  async function handleSelect(theater) {
    setSelected(theater)
    setWeather(null)
    setWeatherError('')
    try {
      const res = await fetch(`/api/weather?lat=${theater.lat}&lng=${theater.lng}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || `The API answered ${res.status}`)
      setWeather(data)
    } catch (err) {
      setWeatherError(err.message)
    }
  }

  return (
    <>
      <div className="d-flex gap-2 align-items-center mb-3">
        <label htmlFor="state" className="form-label m-0">State</label>
        <select id="state" className="form-select w-auto" value={state} onChange={handleStateChange}>
          {/* Until the states arrive, keep the current one in the list so the select isn't empty */}
          {states.length === 0 && <option value={state}>{state}</option>}
          {states.map((s) => (
            <option key={s.state} value={s.state}>{s.state} ({s.count})</option>
          ))}
        </select>
        <span className="text-muted">
          {theaters === null ? 'Loading...' : `${theaters.length} theaters. Click a dot for the weather there.`}
        </span>
      </div>

      {error && <div className="alert alert-danger py-2">{error}</div>}

      {/* The map draws as soon as it can. Until the theaters arrive it has no dots, and that's fine. */}
      <TheaterMap theaters={theaters || []} selectedId={selected?.id ?? null} onSelect={handleSelect} />
      {theaters !== null && theaters.length === 0 && <p className="text-muted mt-2">No theaters in {state}.</p>}

      {selected && (
        <div className="card mt-3">
          <div className="card-body">
            <h2 className="h6 card-title">{selected.city}, {selected.state}: {selected.street}</h2>
            {weatherError ? (
              <p className="text-danger m-0">{weatherError}</p>
            ) : weather === null ? (
              <p className="text-muted m-0"><span className="spinner-border spinner-border-sm" role="status" /> Asking for the weather...</p>
            ) : (
              <p className="m-0">Now: <strong>{weather.tempC} °C</strong>, wind {weather.windKmh} km/h
                <span className="text-muted"> (local time {weather.time.replace('T', ' ')}, from Open-Meteo)</span></p>
            )}
          </div>
        </div>
      )}
    </>
  )
}
