# Cozy Club – MERN boutique with WhatsApp ordering

React + Vite + Tailwind storefront, Express + MongoDB API, private admin panel. No payment gateway: customers submit an **order inquiry**, then send a pre-filled WhatsApp message. Nothing is "confirmed" until the owner confirms it in the admin panel.

## Local setup
Requirements: Node 18+, a MongoDB Atlas cluster (a replica set is required for transactions, Atlas has this by default), a Cloudinary account.

```bash
# API
cd server && cp .env.example .env     # fill in MONGODB_URI, JWT_SECRET (32+ chars), Cloudinary keys, seed admin credentials
npm install
npm run seed                          # creates owner account, categories, settings, 5 DEMO products (no photos)
npm run dev                           # http://localhost:5000

# Frontend (new terminal)
cd client && cp .env.example .env
npm install && npm run dev            # http://localhost:5173  (Vite proxies /api to :5000)
```
1. Open `/admin/login` (not linked anywhere publicly) and sign in with the seed credentials.
2. **Website settings**: set the WhatsApp number (digits only, with country code, e.g. `923001234567`). Checkout is disabled until this is set.
3. Upload photos for the demo products (or delete them) and add your own.

## How inventory & orders work
- Customer checkout creates an inquiry with status **pending**; prices and stock are re-read from MongoDB, never from the browser. Stock is **not** deducted.
- Stock is deducted (inside a MongoDB transaction, and logged in stock history) when you set status to *confirmed*; it is returned if you later set *cancelled/unavailable*.
- Products that appear in any inquiry are archived instead of deleted. Categories with products cannot be deleted.
- Best sellers on the homepage come only from confirmed orders; the section stays hidden until there is data. Testimonials show only reviews you publish.

## Deployment
- **Frontend (Vercel):** root `client`, build `npm run build`, output `dist`. Env: `VITE_API_URL=https://YOUR-API/api`. `vercel.json` handles SPA routing.
- **Backend (Render / Railway / Fly):** root `server`, start `npm start`. Set all env vars from `.env.example`, plus `NODE_ENV=production`, `CLIENT_URL=https://your-frontend`, and `COOKIE_SAMESITE=none` (frontend and API on different domains; HTTPS required). Atlas network access must allow your host.
- **Backups:** enable Atlas Cloud Backup (or scheduled `mongodump`).
- **Sitemap:** the API serves `/sitemap.xml`; add a Vercel rewrite from your frontend's `/sitemap.xml` to it, and update the domain in `client/public/robots.txt`.

## Known gaps (be aware before launch)
- Password-reset links are printed to the **server log**; connect an email provider in `auth.controller.js`.
- SEO: the storefront is a client-rendered SPA (titles/meta/JSON-LD are set in the browser). For strong indexing and link previews add prerendering or move public pages to SSR (e.g. Next.js).
- The cart cannot change size/colour in place (remove and re-add). No wishlist, newsletter or customer-submitted reviews.
- Privacy, terms and returns pages contain placeholder text, replace with your real policies.
- Reset-password and several flows have not been exercised against a live database.
