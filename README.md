# Sanwoo frontend

## Run locally

```sh
npm install
npm run dev
```

For Vercel, use this frontend directory as the project root and set the build command to `npm run build` with output directory `dist`. `vercel.json` rewrites direct route requests such as `/login` and `/admin/dashboard` to the SPA entry point. Web Analytics is mounted in the app; enable it for this project from the Vercel dashboard to collect visits.

Copy `.env.example` to `.env` before starting Vite to load the local demo role credentials. These are public, development-only values, not production secrets.

The landing page is `/`. Business owners sign in at `/login` and land on `/dashboard` when using local demo data or `/app/dashboard` with the API. Platform admins land on the separate `/admin/dashboard`. Public business sign-up is at `/signup`; it always creates a business-owner role. Admin access is provisioned separately. Local accounts and workspace data are held in memory and reset on refresh. The example receipt is available at `/receipt/INV-1047`.

The local demo accepts only the email/password pairs configured with `VITE_DEMO_ADMIN_*` and `VITE_DEMO_BUSINESS_*`. To test sign-in on Vercel, set `VITE_DEMO_MODE=true` and the role credentials as **Preview-only** environment variables, then redeploy. Leave `VITE_API_BASE_URL` unset to use demo authentication; when it is set, sign-in and sign-up use the backend instead. Vite embeds `VITE_` values in public browser code, so these demo credentials are inspectable—never use real credentials, production data, or enable demo mode in the Production environment.

The landing page uses GSAP for its entrance and scroll animations, with motion disabled when the operating system requests reduced motion.

## Brand assets

- `src/assets/logos/` contains the official transparent PNG logo, wordmark, symbol, and square icon in green and white variants.
- `src/components/ui/BrandLogo.jsx` provides the shared asset mapping. Use the full logo on the landing, sign-in, receipt, and admin headers; use the symbol for compact product branding and the white variants on dark surfaces.
- Vite builds `sanwoo-icon-green.png` from the asset folder as the site favicon.
- Core palette: emerald `#123C35`, sage `#D5E8D5`, and gold `#F2B84B`. Use emerald for trust and contrast, sage for calm surfaces, and gold as a restrained confirmation accent rather than small body text.
- Typography pairs DM Sans for product UI with DM Serif Display for editorial emphasis.

## Source structure

- `src/pages/` contains route-level screens.
- `src/components/` contains reusable UI, workspace layout, invoice, and customer components.
- `src/routes/` defines public routes and the protected route guard.
- `src/context/` provides authentication and workspace data.
- `src/api/` contains the HTTP client and feature-specific API modules.
- `src/data/` contains local workspace fixtures.

## API connection

Set `VITE_API_BASE_URL` in a local `.env` file. The protected `/app/*` business routes and `/admin/dashboard` require cookie-based authentication. The frontend expects these JSON endpoints:

- `GET /auth/me`, `POST /auth/login`, `POST /auth/register`, `PATCH /auth/profile`, `POST /auth/logout`
- `GET /business/settings`, `PATCH /business/settings`
- `GET /invoices`, `POST /invoices`
- `GET /customers`, `POST /customers`
- `GET /dashboard/summary`

The Express/MongoDB service, provider payment flow, admin gateway setup, and Render/Railway instructions are in [`backend/README.md`](./backend/README.md). Google sign-in uses `VITE_GOOGLE_CLIENT_ID` in the frontend build and the matching `GOOGLE_CLIENT_ID` on the backend.

List endpoints may return an array directly or `{ "data": [] }`. Resource endpoints may return an object directly or `{ "data": {} }`. Invoices must include non-empty `id`, `customer`, `email`, `item`, and `status` fields plus a numeric `amount`; `status` must be `Pending`, `Paid`, or `Overdue`. New invoice requests include `items: [{ description, quantity, unitPrice, total }]`, with `amount` as the sum of line totals, `paymentLinkExpiryHours` from business settings, and `item` retained as a comma-separated compatibility summary. Existing invoices without `items` continue to display as a single line item. `PATCH /auth/profile` accepts editable `name`, `email`, `businessName`, `businessEmail`, `phone`, and `address`, plus an optional new `password`; it returns the updated account resource including `role`. Business settings use `{ logoDataUrl, brandColor, currency, defaultDueDays, paymentLinkExpiryHours }`, where currency is currently `NGN`, default due days are `7`, `14`, or `30`, and payment link expiry is `1`, `2`, `4`, or `24` hours. `PATCH /business/settings` accepts and returns this settings resource. Customers must include `name`, `email`, and numeric `owing`. The dashboard summary must include numeric `availableBalance`, `pendingSettlement`, `collected`, `paidInvoiceCount`, `customerCount`, and `monthlyChange` fields.

Requests include credentials for an HTTP-only session cookie; the frontend does not persist authentication tokens in local storage. The local frontend workspace does not make API requests.

The API must return an account `role` of `admin` or `business_owner` from `/auth/me` and `/auth/login`. Public registration must create a `business_owner` server-side; never trust a role supplied by the browser. The admin screen uses clearly marked local sample metrics until platform analytics endpoints are connected.
