# ITMC Grade 4 – Crash Course Portal

Run locally: `python3 -m http.server 8765` in this folder, then open http://localhost:8765 (desktop or iPad on the same Wi-Fi: `http://<mac-ip>:8765`).
No build step or dependencies. Progress is stored in the browser (localStorage).

- `js/generators.js` – 137 question generators (answers computed, never hand-typed), 13 topics
- `js/exam.js` – exam blueprint (12 + 12 MC, 5 fill-in, 1 bonus = 175 pts), scoring, 7 papers (diagnostic + 6 mocks)
- `js/components.js` – shared `<itmc-question>` (semi-bold italic prompt, Scratch button) and `<scratch-pad>` (Apple Pencil)
- `js/theory.js`, `js/glossary.js` – topic theory and maths vocabulary

## Deploy (GitHub Pages, free `https://<user>.github.io/<repo>/`)
All paths are relative, so the folder can be served as-is.
```
cd itmc-practice
git init -b main && git add . && git commit -m "ITMC practice portal"
gh repo create itmc-practice --public --source=. --push
gh api -X POST repos/<user>/itmc-practice/pages -f 'source[branch]=main' -f 'source[path]=/'
```
Site goes live in about a minute. Progress and student names are stored only in each visitor's own browser (localStorage).
