// Runs once, the first time the mongo container starts with an empty volume.
// Start over with fresh data:  docker compose down -v   then   docker compose up
// (-v deletes the database volume: every change you made is gone.)
db = db.getSiblingDB('contactsdb');

db.contacts.insertMany([
  { first_name: 'Jamie', last_name: 'Symonds', email: 'jamie@example.com', phone: '902-555-1001' },
  { first_name: 'Randy', last_name: 'Bourque', email: 'randy@example.com', phone: '902-555-1002' },
  { first_name: 'Craig', last_name: 'Collins', email: 'craig@example.com', phone: '902-555-1003' },
  { first_name: 'Alice', last_name: 'Johnson', email: 'alice@example.com', phone: '902-555-1004' },
  { first_name: 'Bob', last_name: 'Smith', email: 'bob@example.com', phone: '902-555-1005' },
]);
