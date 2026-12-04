# Week 13, Class 3: JavaScript or TypeScript?

One extra topic, separate from the app we've been building. Every Vite React app this term came from
`--template react`. Vite has a second template, `--template react-ts`: the same React and the same Vite, with
**types** that your editor checks as you type. Today we compare the two, then write a little TypeScript and break it
on purpose.

**Your `react/app` doesn't change today.** We make a throwaway app beside it, `react/ts-demo` (git-ignored).
Slides: `slides/nodejs_week13_class3.pptx`.

Everything below was tested on Dec 3 2026 with create-vite 9.4.0, Vite 8.4 and TypeScript 7.0.2. Every error message
in this file is the real one.

---

## 1. The two templates, side by side

```bash
npm create vite@9 my-app -- --template react      # JavaScript: what we've used all term
npm create vite@9 my-app -- --template react-ts   # TypeScript
```

| | `--template react` | `--template react-ts` |
|---|---|---|
| Your code | `src/main.jsx`, `src/App.jsx` | `src/main.tsx`, `src/App.tsx` |
| Vite's config | `vite.config.js` | `vite.config.ts` |
| TypeScript's rules | (none) | `tsconfig.json`, which points at `tsconfig.app.json` (for `src`) and `tsconfig.node.json` (for `vite.config.ts`) |
| `npm run build` | `vite build` | `tsc -b && vite build` |
| devDependencies | `vite`, `@vitejs/plugin-react`, `@types/react`, ... | the same, plus `typescript` and `@types/node` |
| Files | 15 | 18 (everything else is identical) |

`App.tsx` is the same as `App.jsx` word for word. `main.tsx` differs by one character:

```tsx
createRoot(document.getElementById('root')!).render(
```

`getElementById` returns `HTMLElement | null`, and `createRoot` won't take `null`. The `!` says "trust me, it's not
null." It checks nothing when the code runs.

### Who checks the types?

| Tool | What it does with your types |
|---|---|
| VS Code, and `tsc` in `npm run build` | **Checks** them: red squiggles, error messages. Writes no files |
| Vite (`npm run dev`) | **Deletes** them without reading them, then serves plain JavaScript |
| The browser | Never sees them |

So a type error **doesn't** stop `npm run dev`. It shows up in VS Code, and it stops `npm run build`.

---

## 2. TypeScript in one block

```ts
let year: number = 1975          // a type goes after a colon
let title = 'Jaws'               // no type written: TypeScript works out it's a string

type Movie = {                   // a name for the shape of an object
  title: string
  year: number
  rated?: string                 // ? = may be missing
}

function decadeOf(year: number): string {   // what goes in, what comes out
  return `${Math.floor(year / 10) * 10}s`
}

const movies: Movie[] = []       // an array of Movies
let rated: 'G' | 'PG' | 'R'      // one of these three strings
useState<Movie[]>([])            // tell useState what the array will hold
```

---

## 3. Code along

Run every command from the **repo root** in the VS Code terminal, in **PowerShell**. Git Bash rewrites `/app/...` into
a Windows path. If you must use Git Bash, put `MSYS_NO_PATHCONV=1 ` in front of each command.

### Part 1: scaffold a react-ts app (about 1 minute)

First stop `react/app`'s dev server (**Ctrl+C** in its terminal). Only one app can have port 5173.

```powershell
docker compose exec -w /app react npm create vite@9 ts-demo -- --template react-ts --no-immediate
docker compose exec -w /app/ts-demo react npm install
```

`-w /app` runs the command in the react container's `/app` folder, which is our `react` folder. So the new app lands
in `react/ts-demo`, beside `react/app`.

Now open `react/ts-demo/vite.config.ts` and replace the whole file. It needs the same two Docker lines as
`react/app`'s config:

```ts
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,                  // listen for Docker, so http://localhost:5173 works
    watch: { usePolling: true }, // Windows doesn't tell the container a file changed: check every 100 ms
  },
})
```

### Part 2: `react/ts-demo/src/MovieCard.tsx` (a new file)

Type this one instead of pasting it: when you type `movie.`, VS Code lists `title`, `year` and `rated`.

```tsx
export type Movie = {
  title: string
  year: number
  rated?: string
}

type Props = {
  movie: Movie
}

export default function MovieCard({ movie }: Props) {
  return (
    <div className="card">
      <h2>{movie.title}</h2>
      <p>{movie.year} · {movie.rated ?? 'Not rated'}</p>
    </div>
  )
}
```

- `export type`: `App.tsx` will import `Movie` too.
- `{ movie }: Props`: the type goes after the whole props object, not after `movie`.
- `rated?` means `string | undefined`, so we decide what to show when it's missing (`?? 'Not rated'`).

### Part 3: `react/ts-demo/src/App.tsx` (replace the whole file)

```tsx
import MovieCard, { type Movie } from './MovieCard'

const jaws: Movie = { title: 'Jaws', year: 1975, rated: 'PG' }

export default function App() {
  return (
    <main>
      <MovieCard movie={jaws} />
      <MovieCard movie={{ title: 'Alien', year: 1979 }} />
    </main>
  )
}
```

Start it, then open http://localhost:5173:

```powershell
docker compose exec -w /app/ts-demo react npm run dev
```

You should see two unstyled cards: **Jaws** (1975 · PG) and **Alien** (1979 · Not rated).

### Part 4: break it three ways

Make **one change at a time** in `App.tsx`. Hover the red line, read the message, then undo it. (Make two mistakes in
the same object and TypeScript reports only the first one.)

| # | Change | What TypeScript says |
|---|---|---|
| 1 | `year: 1979` → `year: '1979'` | `Type 'string' is not assignable to type 'number'.` |
| 2 | `title: 'Alien'` → `titel: 'Alien'` | `Object literal may only specify known properties, but 'titel' does not exist in type 'Movie'. Did you mean to write 'title'?` |
| 3 | `<MovieCard movie={jaws} />` → `<MovieCard />` | `Property 'movie' is missing in type '{}' but required in type 'Props'.` and also `'jaws' is declared but its value is never read.` |

Now put mistake 1 back (`year: '1979'`) and leave it there:

- **The dev server still serves the page**, and Alien still shows 1979. Vite deleted the types without reading them.
- **The build fails.** In a second terminal:

```powershell
docker compose exec -w /app/ts-demo react npm run build
```

```text
src/App.tsx(9,43): error TS2322: Type 'string' is not assignable to type 'number'.
```

`tsc -b` failed, so `vite build` never ran. To check the types without building:

```powershell
docker compose exec -w /app/ts-demo react npx tsc -b
```

Undo mistake 1 when you're done.

### The same three bugs in JavaScript

| Mistake | In a `.jsx` file you find out... | In a `.tsx` file you find out... |
|---|---|---|
| `year: '1979'` | Maybe never. It prints fine, until someone does math: `'1979' + 1` is `'19791'` | As you type |
| `titel: 'Alien'` | When you notice a card with an empty heading. No error anywhere | As you type, with the fix |
| `<MovieCard />` | In the browser: a white page, and `Cannot read properties of undefined (reading 'title')` in the console | As you type |

---

## 4. Three things that trip people up

**`import type`.** This template wants imports of types marked with the word `type`:

```tsx
import { Movie } from './MovieCard'
// error TS1484: 'Movie' is a type and must be imported using a type-only import when 'verbatimModuleSyntax' is enabled.

import { type Movie } from './MovieCard'   // fixed
```

**No `enum`.** Lots of tutorials use `enum`. This template only allows TypeScript that can simply be deleted, and an
`enum` can't be:

```ts
enum Rating { G, PG }
// error TS1294: This syntax is not allowed when 'erasableSyntaxOnly' is enabled.

type Rating = 'G' | 'PG'   // use a union instead
```

**`res.json()` isn't checked.** This compiles with no error, whatever the API sends:

```ts
const res = await fetch('/api/movies')
const data: Movie[] = await res.json()   // a promise you make, not a check
```

`res.json()` returns `any`, and types are gone by the time the code runs. If the API sends `[{ "name": "Jaws" }]`,
`data[0].title` is just `undefined`. TypeScript checks your **code**, not your **data**. Check data from the network
yourself, the same way our API checks `req.body`.

---

## 5. Try it: two more types

1. In `MovieCard.tsx`, write `decadeOf(year: number): string`, which turns `1979` into `'1970s'`. Show it in the `<p>`.
2. Call `decadeOf('1979')` and read the error.
3. In `App.tsx`, keep the movies in `useState<Movie[]>([jaws])` and render them with `map`.
4. Add a button that adds `{ title: 'Up' }`. What does TypeScript want?

<details>
<summary>Answers (tested)</summary>

**2.** `Argument of type 'string' is not assignable to parameter of type 'number'.`

**4.** `Property 'year' is missing in type '{ title: string; }' but required in type 'Movie'.` Add `year: 2009`.
(You could make `year` optional in `Movie` instead, but then `decadeOf(movie.year)` complains: TypeScript follows the
change everywhere it matters.)

`react/ts-demo/src/MovieCard.tsx`:

```tsx
export type Movie = {
  title: string
  year: number
  rated?: string
}

type Props = {
  movie: Movie
}

function decadeOf(year: number): string {
  return `${Math.floor(year / 10) * 10}s`
}

export default function MovieCard({ movie }: Props) {
  return (
    <div className="card">
      <h2>{movie.title}</h2>
      <p>{movie.year} · {movie.rated ?? 'Not rated'} · {decadeOf(movie.year)}</p>
    </div>
  )
}
```

`react/ts-demo/src/App.tsx`:

```tsx
import { useState } from 'react'
import MovieCard, { type Movie } from './MovieCard'

const jaws: Movie = { title: 'Jaws', year: 1975, rated: 'PG' }

export default function App() {
  const [movies, setMovies] = useState<Movie[]>([jaws])

  function addUp() {
    setMovies([...movies, { title: 'Up', year: 2009 }])
  }

  return (
    <main>
      <button onClick={addUp}>Add Up</button>
      {movies.map((m) => <MovieCard key={m.title} movie={m} />)}
    </main>
  )
}
```

`key={m.title}` is fine while the titles are unique. Clicking **Add Up** twice gives two cards with the same key, and
React warns in the console. Fixing that is a good extra exercise.

</details>

---

## 6. So which one?

| Stay with JavaScript when... | Reach for TypeScript when... |
|---|---|
| The app is small, or a prototype you'll throw away | The app will grow, or live for more than a term |
| You're still getting comfortable with React itself | More than one person works on the code |
| You're following a JavaScript tutorial or course | Your data has a shape worth writing down (movies, users) |
| You want fewer files, and no type check that can fail the build | You want the editor to catch typos and renames |

You don't have to start over to switch. Add `typescript` and a `tsconfig.json`, then rename one `.jsx` to `.tsx` at a
time: with `allowJs` turned on, the two kinds of file work side by side.

---

## Clean up

Stop the ts-demo dev server (**Ctrl+C**). Then delete `react/ts-demo` in VS Code, or:

```powershell
docker compose exec react rm -rf /app/ts-demo
```

To go back to your own app: `docker compose exec -w /app/app react npm run dev`.

## Troubleshooting

| Problem | Fix |
|---|---|
| `Port 5173 is in use`, or Vite moves to 5174 | Another dev server is still running. `docker compose exec react pkill -f vite`, then start again |
| http://localhost:5173 can't be reached, but the terminal says ready | `vite.config.ts` is missing `host: true` (Part 1) |
| Saving a file doesn't update the page | `vite.config.ts` is missing `watch: { usePolling: true }` (Part 1) |
| No red squiggles in VS Code | `npm install` has to finish first. Then Ctrl+Shift+P > **TypeScript: Restart TS Server** |
| `npm create` says the folder is not empty | `react/ts-demo` already exists. Delete it (above) and scaffold again |
| `OCI runtime exec failed ... chdir ... no such file or directory` | You're in Git Bash. Use PowerShell, or put `MSYS_NO_PATHCONV=1 ` in front |
