# StyleSense

StyleSense is a fashion storefront with a React client and an Express API. The
existing catalogue, sign-in flow, style preferences, wishlist, shopping bag,
and demo orders are kept. Product and hero photography uses remote Unsplash
images, so an internet connection is needed to display the photos.

## Requirements

- Node.js 20 or newer and npm
- Python is not needed for the current JavaScript recommendation logic

## Start the frontend

Open a terminal in `client` and run:

```powershell
npm install
npm run dev
```

Open the local address printed by Vite (normally `http://localhost:5173`). In
development, Vite forwards `/api` requests to the backend at port 3000.

## Start the backend

Open a second terminal in `server` and run:

```powershell
npm install
npm start
```

The API listens at `http://localhost:3000`. To run it in watch mode, use
`npm run dev`. To run the API tests, use `npm test` from `server`.

The API uses a local JSON file store in the ignored `server/.data` directory.
It creates a signing key there on first start. Keep this directory private and
never commit it. The API can also be started without a `.env` file; copy
`.env.example` to `.env` only if you want to configure the optional port or
environment mode.

## Project layout

```text
client/       React, Vite, Tailwind CSS, and the storefront UI
server/       Express API, catalog data, authentication, and API tests
ai-engine/    Notes for a future standalone Python recommendation engine
```

The current recommendations are intentionally transparent: products are ranked
by matching style tags and then by popularity. No separate Python or trained
machine-learning integration existed in the original project, so this
reorganization keeps the working recommendation behavior in the API instead
of adding a disconnected model.

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/products` | List products; optionally filter with `search` and `category` |
| `GET` | `/api/recommendations` | Get products ranked for the signed-in user's style preferences |
| `POST` | `/api/auth/register` | Create an account and sign in |
| `POST` | `/api/auth/login` | Sign in |
| `POST` | `/api/auth/logout` | Sign out |
| `GET` | `/api/me` | Read the signed-in profile |
| `PATCH` | `/api/me/preferences` | Update style preferences |
| `GET`, `POST`, `PATCH`, `DELETE` | `/api/cart` | Read and update the signed-in user's shopping bag |
| `GET`, `POST`, `DELETE` | `/api/wishlist` | Read and update saved products |
| `GET`, `POST` | `/api/orders` | View history and place a demo order |

## Demo limitations

Orders are local demo records. The project does not process payments or arrange
shipping. The JSON store is intended for local learning and development, not
production traffic.
