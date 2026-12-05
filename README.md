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

## Deploying to Vercel (two projects, one repo)

| Project | Root Directory | Needs |
|---|---|---|
| `royalchy-api` | `server` | `MONGODB_URI` (Atlas, required), `JWT_SECRET`, `CLIENT_URL`, `ADMIN_*`, `PAYSTACK_*`, `SMTP_*` |
| `royalchy-client` | `client` | `VITE_API_URL=https://<your-api>.vercel.app/api` |

1. Push to GitHub, then import the repo in Vercel **twice** — once per row above.
2. Deploy the **API first**. Open `https://<your-api>.vercel.app/api/health` — expect `{"ok":true,...}`.
3. Deploy the **client** with `VITE_API_URL` set (Vite bakes it in at build time).
4. Back in the API project, set `CLIENT_URL=https://<your-client>.vercel.app` and redeploy (CORS + Paystack callbacks + email links).

The API runs as one serverless function (`server/api/index.js`); the first
request of a cold start connects, seeds the catalogue, and creates the admin.

## Project layout

```
server/  Express API — auth, products, orders, bespoke, payments, admin
client/  React + Vite storefront — shop, bag, checkout, dashboards
```
