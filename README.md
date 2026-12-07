# Vertix UI

Standalone Next.js and TypeScript frontend for the Vertix 3D asset marketplace.

## Run locally

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api/v1`.
2. In the API project, configure MySQL, JWT secrets, and Cloudinary credentials; run `npm run db:migrate`, `npm run db:seed:categories`, and `npm run db:seed:admin`.
3. Allow `http://localhost:3000` in the API's `CORS_ORIGINS`, then start the API with `npm run dev`.
4. Run `npm run dev` here and open `http://localhost:3000`.

## Connected flows

- Customer registration and sign in use `/auth/register` and `/auth/login`.
- The access token is kept in session storage; the refresh token stays in the API's HTTP-only cookie.
- Customers browse and filter published assets through `/assets` and `/categories`, then open `/assets/:slug` for listing details.
- Asset details show an interactive mouse-controlled viewer when an optional public GLB preview was uploaded. The paid source file stays private and downloadable only after purchase.
- Customer workflows use `/cart`, `/wishlist`, `/orders`, and `/library`. Checkout creates a completed **demo order** and grants a library entitlement; it does not charge a payment method.
- Source downloads are available only to entitled customers. The API returns a short-lived Cloudinary download URL from `POST /library/:assetId/download`.
- Admins manage uploads and publishing at `/admin/assets` and categories at `/admin/categories`.
- Uploads send `modelFile`, `previewImage`, `title`, `description`, `price`, and optional category, tags, compatible software, license, and version as multipart form data.
- Admin uploads can include an optional `previewModelFile` GLB (5 MiB maximum). This file is public for browser viewing; use a lightweight preview export, not the paid source file.

Run `npm run db:migrate` in the API project to create the catalog and commerce tables before using these screens.

## Suggested demo walkthrough

1. Sign in with the provisioned admin account, create or review categories, upload a model file and preview, edit the listing, and publish it.
2. Register/sign in as a customer, search/filter the published catalog, save an asset, add it to the cart, and complete the clearly labeled demo checkout.
3. Show the order and library entries, then download the source file. The API only grants a short-lived link to the customer who owns that asset.
