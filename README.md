# Royalchy Couture — Full-Stack Boutique

Timeless pieces. Premium finish. A complete e-commerce experience for **RC Couture**:
React storefront, Express + MongoDB API, JWT auth, bespoke tailoring requests,
order tracking, an elegant atelier admin dashboard, and **Paystack** payments.

## Run it

```bash
# 1. API (serves the built storefront too)
cd server && npm install && npm start

# 2. Build the storefront (first time / after changes)
cd client && npm install && npm run build
```

Then open **http://localhost:5000** in a browser.

No MongoDB setup needed for a first look: without `MONGODB_URI` the API runs on
an in-memory MongoDB and seeds 10 pieces plus the admin account automatically.

For frontend development with hot reload instead:

```bash
cd client && npm run dev   # http://localhost:5173 (proxies /api → :5000)
```

## Logins

| Role | Email | Password |
|---|---|---|
| Admin (atelier) | `admin@royalchycouture.com` | `RoyalAdmin123!` |
| Client | register a fresh account at `/register` | — |

Admin lives at `/admin`: revenue chart, order fulfilment, bespoke quotes,
catalogue CRUD, client list. Clients get `/dashboard`: orders with live
timelines, bespoke tracking, saved measurements.

## Going live with Paystack + MongoDB

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas) and
   copy the connection string into `server/.env` as `MONGODB_URI`.
2. Copy your Paystack **test then live** keys from
   [Dashboard → Settings → Developers](https://dashboard.paystack.com/#/settings/developers)
   into `PAYSTACK_SECRET_KEY` / `PAYSTACK_PUBLIC_KEY`.
3. Set `CLIENT_URL` to your public storefront URL and `JWT_SECRET` to a long
   random string, then rebuild the client and restart the API.

Without Paystack keys, checkout runs in **demo mode**: orders flow through a
local callback that marks them paid so the whole journey is testable.

## Deploying to Vercel (one project, two services)

The repo root `vercel.json` declares two
[services](https://vercel.com/docs/services) sharing one domain: `client`
(Vite) serves `/`, and `server` (Express) serves `/api/*`. No bindings are
needed — the browser calls the API over the public `/api` path, and the
server never calls the client (it only builds callback/email URLs from
`CLIENT_URL`).

1. Push to GitHub, then import the repo in Vercel **once** (no Root Directory).
2. Set the shared env vars: `MONGODB_URI` (Atlas, required),
   `JWT_SECRET` (long random string), `CLIENT_URL` (your project URL, e.g.
   `https://royalchy.vercel.app`), plus `ADMIN_*`, `PAYSTACK_*`, `SMTP_*`
   as needed. Leave `VITE_API_URL` unset — same-domain `/api` just works.
3. Deploy. Open `https://<your-project>.vercel.app/api/health` — expect
   `{"ok":true,...}`. The first boot connects, seeds the 10-piece
   catalogue, and creates the admin account.

For local multi-service dev, `vercel dev` runs both services together;
the two-terminal flow above (`npm start` + `npm run dev`) keeps working too.

## Project layout

```
server/  Express API — auth, products, orders, bespoke, payments, admin
client/  React + Vite storefront — shop, bag, checkout, dashboards
```
