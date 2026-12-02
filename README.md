# Study with Next.js

An interactive Next.js site for studying the team's Laravel inventory project:
REST API basics, Laravel MVC, a clickable code explorer, and interactive diagrams.

## Run it

Needs Node 20.9 or newer.

    npm install
    npm run dev

Open http://localhost:3000.

`npm run build && npm start` makes a production build. `npm run typecheck` runs tsc.

## Where things are

- `/` home: the animated request path and the study path
- `/learn/rest`, `/learn/mvc`: the two lessons
- `/code`: the explorer. Click a highlighted block to read what it does. Switch on "Predict first" to guess before you read; missed blocks collect under Practice, Review
- `/diagrams`: request path, architecture map, ERD, policy simulator, legacy comparison
- `/lab`: break-it lab. Change a line of real code and replay a request station by station
- `/cheatsheets`: printable one-page summaries (use Print or save as PDF)
- `/practice`: quiz, flashcards, fill-the-code (exam format) and order-the-steps
- `/sources`: reference links (MDN, Laravel docs, Fielding)

The Laravel files in `content/repo/` are the real source, unchanged. The explanations
live in `src/data/files/*.ts`; each block is found by a text anchor, so if you edit
a PHP file, update the matching anchor.

## Needs internet

Fonts (Bricolage Grotesque, Figtree, JetBrains Mono) are fetched by Next at build or first
`npm run dev`. The MDN reference figures load from MDN's servers in your browser. Offline, the
figures show a note with a link, and everything else still works.

## Shortcuts and settings

- Press `/` or Ctrl+K (Cmd+K) to search every explanation.
- The "Aa" button sets theme (dark, light, auto) and text size, and prints the page. Choices are saved in your browser.
