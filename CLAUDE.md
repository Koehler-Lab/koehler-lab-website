# Notes for Claude

- Content lives in YAML under `src/_data/`. Prefer editing data files over templates.
- Keep page URLs unchanged; they mirror the old Squarespace paths.
- New photos go in `src/images/<people|news|…>/` as JPEG, about 800px wide for headshots.
- Lab authors are bolded automatically from `lab_authors` in `publications.yaml`;
  add a new member's citation form there (e.g. `Smith AB`).
- Run `npm run build` before opening a PR. Never push straight to `main`.
