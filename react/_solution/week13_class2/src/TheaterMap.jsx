import { useEffect } from 'react'
import { MapContainer, TileLayer, CircleMarker, Tooltip, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css' // Leaflet's own CSS: without it the map tiles land in a jumbled pile

// Week 13 class 2: one dot per theater. Like DecadeChart, this component never fetches:
// TheatersPage fetches, and passes the theaters down as props.
//
// Props:
//   theaters   - [ { id, street, city, state, lat, lng } ] (the API already flattened GeoJSON's [lng, lat])
//   selectedId - the id of the theater that was clicked, or null
//   onSelect(theater) - a dot was clicked

// MapContainer's center and zoom are only read once, on the first render. To move the map when the
// data changes we need the Leaflet map itself: useMap() gives it to any component INSIDE MapContainer.
function FitToTheaters({ theaters }) {
  const map = useMap()
  useEffect(() => {
    if (theaters.length > 0) {
      // Zoom and pan so every dot fits: the view comes from the data, not from a hard-coded city
      map.fitBounds(theaters.map((t) => [t.lat, t.lng]), { padding: [30, 30], maxZoom: 12 })
    }
  }, [map, theaters])
  return null // it draws nothing: it only moves the map
}

export default function TheaterMap({ theaters, selectedId, onSelect }) {
  return (
    // A Leaflet map needs a height. Without one it is 0px tall, and you see nothing (and no error).
    <MapContainer center={[39.8, -98.6]} zoom={4} style={{ height: 420 }} className="rounded border">
      {/* The background tiles come from OpenStreetMap: a third-party service, free, no key, attribution required */}
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {theaters.map((t) => (
        <CircleMarker
          key={t.id}
          center={[t.lat, t.lng]}   // Leaflet: [latitude, longitude]. GeoJSON (MongoDB): [longitude, latitude].
          radius={t.id === selectedId ? 10 : 7}
          pathOptions={{ color: '#ffffff', weight: 2, fillColor: t.id === selectedId ? '#8e3b46' : '#0b7ea3', fillOpacity: 0.9 }}
          eventHandlers={{ click: () => onSelect(t) }}
        >
          <Tooltip>{t.city}: {t.street}</Tooltip>
        </CircleMarker>
      ))}
      <FitToTheaters theaters={theaters} />
    </MapContainer>
  )
}
