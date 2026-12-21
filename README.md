# Sanwoo frontend

## Run locally

```sh
npm install
npm run dev
```

For Vercel, use this frontend directory as the project root and set the build command to `npm run build` with output directory `dist`. `vercel.json` rewrites direct route requests such as `/login` and `/admin/dashboard` to the SPA entry point.

Copy `.env.example` to `.env` before starting Vite to load the local demo role credentials. These are public, development-only values, not production secrets.

The landing page is `/`. Business owners sign in at `/login` and land on `/dashboard` when using local demo data or `/app/dashboard` with the API. Platform admins land on the separate `/admin/dashboard`. Public business sign-up is at `/signup`; it always creates a business-owner role. Admin access is provisioned separately. Local accounts and workspace data are held in memory and reset on refresh. The example receipt is available at `/receipt/INV-1047`.

The local demo accepts only the email/password pairs configured with `VITE_DEMO_ADMIN_*` and `VITE_DEMO_BUSINESS_*`. Demo values are for visual testing only and must never be used in a deployed environment. When `VITE_API_BASE_URL` is set, sign-in and sign-up use the backend instead.

The landing page uses GSAP for its entrance and scroll animations, with motion disabled when the operating system requests reduced motion.

## Brand assets

- The mark combines a flowing ribbon-shaped “S” with a check to connect the brand to invoices and successful payment.
- `public/sanwoo-mark.svg` is the transparent ribbon-and-check mark for app headers and compact placements.
- `public/sanwoo-logo.svg` is the horizontal logo lockup with the “Invoices that get paid” tagline.
- `public/favicon.svg` is the rounded, dark-emerald app icon.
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

- `GET /auth/me`, `POST /auth/login`, `POST /auth/register`, `POST /auth/logout`
- `GET /invoices`, `POST /invoices`
- `GET /customers`, `POST /customers`
- `GET /dashboard/summary`

List endpoints may return an array directly or `{ "data": [] }`. Resource endpoints may return an object directly or `{ "data": {} }`. Invoices must include non-empty `id`, `customer`, `email`, `item`, and `status` fields plus a numeric `amount`; `status` must be `Pending`, `Paid`, or `Overdue`. Customers must include `name`, `email`, and numeric `owing`. The dashboard summary must include numeric `availableBalance`, `pendingSettlement`, `collected`, `paidInvoiceCount`, `customerCount`, and `monthlyChange` fields.

Requests include credentials for an HTTP-only session cookie; the frontend does not persist authentication tokens in local storage. The local frontend workspace does not make API requests.

The API must return an account `role` of `admin` or `business_owner` from `/auth/me` and `/auth/login`. Public registration must create a `business_owner` server-side; never trust a role supplied by the browser. The admin screen uses clearly marked local sample metrics until platform analytics endpoints are connected.
