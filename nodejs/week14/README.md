# Week 14: The Full Stack, Start to Finish

**Class 1** is a short lecture (about 20 minutes) that puts the whole term in one picture. Then the rest of class is
yours: a work session for your final project. Use it however helps you most.

The lecture ends with **[fullstack-starter/](fullstack-starter/)**, the smallest MERN app we could make: MongoDB, an
Express API with six routes, and a React page. It runs with one command, and **you can use it as the starting point for
your final project**. Slides: `slides/nodejs_week14.pptx`.

## The lecture in eight lines

1. **An HTTP request** is plain text: a request line (`VERB /path HTTP/1.1`), headers, a blank line, then an optional body.
   The response has a status line (`HTTP/1.1 200 OK`), headers, a blank line and a body.
2. **GET** puts its data in the URL (`/search?q=jaws`), so it ends up in your history, bookmarks and server logs.
   **POST** puts it in the body. That's not secret either: only **HTTPS** encrypts the request, and it encrypts all of it (path, headers and body).
3. **AJAX** (XMLHttpRequest, 1999, named in 2005) let JavaScript make a request without reloading the page.
   **`fetch()`** (2015) is the modern way to do the same thing, with promises.
4. A **REST API** turns verbs and paths into database work: GET → find / SELECT, POST → insertOne / INSERT,
   PUT and PATCH → replaceOne and updateOne / UPDATE, DELETE → deleteOne / DELETE.
5. **PUT** replaces the whole thing. **PATCH** changes only the fields you send.
6. Status codes tell you what happened: **200** OK, **201** created, **204** no content, **400** your mistake,
   **404** not found, **500** the server's mistake.
7. **The Vite proxy**: the browser only ever talks to `localhost:5173`. Vite passes `/api/...` on to the API, so
   the browser sees one origin and there's no CORS.
8. **Monolith vs separate front end and API**: one PHP page that queries and prints HTML is quick to build. Splitting
   the React front end from the API lets you change, test and scale each half on its own, and gives one API to the web, a phone app and anything else.

## Run the starter

The starter uses the same ports as the course stack (27017, 3001, 5173), so stop the course stack first.

```powershell
# 1. In the INET2005 folder: stop the course containers
docker compose down

# 2. Copy the starter OUT of the course repo, to wherever you keep projects
Copy-Item -Recurse nodejs/week14/fullstack-starter C:\Repos\my-final-project
cd C:\Repos\my-final-project
code .                                   # open it in VS Code

# 3. The API's settings, then start all three containers
Copy-Item api/.env.example api/.env
docker compose up
```

Open **http://localhost:5173**: five contacts. Then open `api/requests.http` and send requests 1 to 9, in order
(you need the **REST Client** extension). Watch the status codes: 200, 404, 201, 200, 200, 200, 204, 404, 400.

Back to the course stack later: `docker compose down` in the starter, `docker compose up -d` in INET2005.

## Put it in your own GitHub repo

In the copied folder (not in INET2005: that's already a repo):

```powershell
git init -b main
git add .
git status                               # check: no .env and no node_modules in the list
git commit -m "Start from the full-stack starter"
```

On **github.com**: **New repository** → a name → Public or Private → **don't** tick README, .gitignore or license →
**Create repository**. GitHub then shows the commands for "push an existing repository". They look like this:

```powershell
git remote add origin https://github.com/YOUR-NAME/YOUR-REPO.git
git push -u origin main
```

Refresh the GitHub page: your code is there. From now on, every time something works:
`git add .` → `git commit -m "what you did"` → `git push`.

## Make it yours

The starter's [README](fullstack-starter/README.md) has the full list. In short: rename `contacts` to your collection
in the seed file, `.env`, `server.js` and `requests.http`. Get every request in `requests.http` working
**before** you touch React, then change `App.jsx` to show your data.

## Something not working?

| You see | Try |
|---|---|
| `port is already allocated` | Something else is using that port, most likely the course stack: `docker compose down` in INET2005 |
| `Missing settings: copy api/.env.example to api/.env` | You skipped step 3. Copy it, then save `server.js` once (nodemon restarts) |
| The page says *The API answered 502* | Vite can't reach the API: it isn't running, or it crashed. `docker compose logs api` |
| The page says *The API answered 500* | The API is running but a route threw an error: the details are in `docker compose logs api` |
| Your seed changes don't show up | The seed only runs on an empty database: `docker compose down -v`, then `docker compose up` |
| `git status` lists `.env` | The `.gitignore` didn't come with the copy. Copy it from `nodejs/week14/fullstack-starter/.gitignore` |
