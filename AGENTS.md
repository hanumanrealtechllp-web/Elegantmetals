## Project architecture

- Use TanStack Start file-based routes and shared site components for public company pages; do not add a second router, because the existing framework owns route matching and server rendering. Keep `/products` as a path layout with a catalogue index leaf so product detail pages can set self-referencing SEO metadata independently.
- Keep the static product catalogue and supplied company facts in shared frontend data; enquiries submitted on the site are also saved to MySQL.
- Keep UI code in `src/frontend`, the HTTP API and config in `src/backend`, and MySQL schema, migration and seed code in `src/database`; `src/routes` stays where TanStack Start expects it. `/api/*` is handled in `src/server.ts`, and every non-public endpoint requires the admin session.
