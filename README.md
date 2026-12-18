# Steel Trade - Elegant Metals & Minerals

Corporate website for Elegant Metals & Minerals Pvt Ltd, showcasing steel billets, blooms, and round bars.

## Development

Prerequisites: Node.js (v18+ or v20+) and npm.

```sh
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run tests
npm test
```

## Structure

- `src/routes` - pages (TanStack Start file routes)
- `src/frontend` - components, hooks, images
- `src/backend` - `/api` handlers, admin auth, environment config
- `src/database` - MySQL connection, table schema, migration, seed data

## Database and server

Copy `.env.example` to `.env` and fill in the MySQL and admin values. Tables and
columns are created automatically when the server handles its first request. To add
one, edit `src/database/schema.ts`.

For a Node.js server:

```sh
NITRO_PRESET=node-server npm run build
node --env-file=.env .output/server/index.mjs
```
