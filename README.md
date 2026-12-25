# Our Chemist — Frontend

Modern React + TypeScript frontend for the **Our Chemist** Java Spring Boot + MongoDB pharmacy backend.

## Features

- **Chemist Authentication**: Register, sign in, and sign out (`POST /api/auth/register`, `/login`, `/logout`).
- **Dashboard**: Quick search bar, live session activity summary (strictly from real API calls made in this browser), and recent medicine/sale shortcuts.
- **Medicine Inventory**: Case-insensitive search by **Brand Name** (`GET /api/drug/search-brand-name`), **Generic Name** (`GET /api/drug/drugs/search-drug`), or direct lookup by **MongoDB ID** (`GET /api/drug/{id}`), with CSV export.
- **Add Medicine**: Validated batch registration form (`POST /api/drug/add-drug`) enforcing integer pricing/stock and valid future expiry dates.
- **Medicine Details**: Full batch view including batch number, manufacture/expiry dates, expiry alerts, stock value, and one-click add to sale.
- **Point of Sale**: Multi-item dispensing cart with expiry pre-check, duplicate-item prevention, stock bounds, and transactional checkout (`POST /api/sales`).
- **Sales Lookup & Printable Receipts**: Retrieve any sale by ID (`GET /api/sales/{id}`) with clean print styling.
- **Settings**: Local display currency symbol, low-stock badge threshold, API status view, and local cache reset.

## Tech Stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS v4
- React Router v7
- Axios
- Lucide React

## Configuration

Copy `.env.example` to `.env.local` if you need to customize backend URLs:

```env
# Leave empty during local dev so Vite proxies /api to VITE_API_PROXY_TARGET (avoids CORS issues).
VITE_API_BASE_URL=

# Target Spring Boot origin used by Vite's dev/preview proxy.
VITE_API_PROXY_TARGET=http://localhost:8080
```

For Vercel production deployments, set `VITE_API_BASE_URL` to the backend origin (for example, `https://newchemo.onrender.com`) in the project's Environment Variables and redeploy. Vite embeds this value at build time; `API_BASE_URL` without the `VITE_` prefix is not exposed to the frontend. The frontend sends authentication requests to `/api/auth/login` and `/api/auth/register` on that backend.

## Scripts

```powershell
npm install
npm run dev      # http://localhost:5173 (proxies /api -> http://localhost:8080)
npm run build    # Type-checks with tsc -b and builds production bundle in dist/
npm run preview  # Previews production build at http://localhost:4173
npm run lint     # Runs oxlint
```
