import { useEffect, useState } from 'react'

export default function App() {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Runs once, after the first render: one GET to the API.
  // "/api/contacts", not "http://localhost:3001/...": Vite's proxy passes it on (vite.config.js).
  useEffect(() => {
    fetch('/api/contacts')
      .then((res) => {
        if (!res.ok) throw new Error(`The API answered ${res.status}`) // fetch() doesn't throw on a 404 or 500
        return res.json()
      })
      .then((data) => setContacts(data)) // new state: React renders again, with the list
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <main>
      <h1>Contacts</h1>
      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
            </tr>
          </thead>
          <tbody>
            {contacts.map((c) => (
              <tr key={c._id}>
                <td>{c.first_name} {c.last_name}</td>
                <td>{c.email}</td>
                <td>{c.phone}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  )
}
