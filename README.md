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

```
frontend/   pages (routes), components, hooks, images, styles
backend/    server entry, /api handlers, admin login, config
database/   MySQL connection, table schema, migration, seed data
public/     static files
```

It is one application with one `package.json`: `npm run dev` runs all three.

## Database and server

Copy `.env.example` to `.env` and fill in the MySQL and admin values. Tables and
columns are created automatically when the server handles its first request. To add
one, edit `database/schema.ts`.

For a Node.js server (Node 22.12 or newer):

```sh
npm ci
npm run build
npm start
```

On Hostinger's Node.js web app: build command `npm run build`, entry file
`start.mjs`, and add the variables from `.env.example` in the environment settings.
