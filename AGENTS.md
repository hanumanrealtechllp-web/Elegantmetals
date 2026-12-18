## Project architecture

- Use TanStack Start file-based routes and shared site components for public company pages; do not add a second router, because the existing framework owns route matching and server rendering. Keep `/products` as a path layout with a catalogue index leaf so product detail pages can set self-referencing SEO metadata independently.
- Keep the static product catalogue and supplied company facts in shared frontend data; enquiries submitted on the site are also saved to MySQL.
- Keep UI code and pages in `frontend/`, the HTTP API, auth, config and server entry in `backend/`, and MySQL schema, migration and seed code in `database/`. It is one TanStack Start app (`srcDirectory: "frontend"`); `/api/*` is handled in `backend/server.ts`, and every non-public endpoint requires the admin session.
