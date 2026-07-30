# What was added to this site

Originally a display-only showcase site (Lovable / TanStack Start). Added on
top of it, using the same design system:

- **Cart** — "Add to Bag" everywhere, a slide-over bag, backed by `localStorage`.
- **Live catalog** — products come from Supabase, so admin changes show up
  for every visitor.
- **Product pages** — every item has its own route (`/product/<id>`).
- **4 payment methods** — Cash on Delivery, JazzCash, EasyPaisa, NayaPay.
  For the wallet methods, the customer sees your account details and
  uploads a payment screenshot right in the cart drawer (or later, on the
  Track Order page if they didn't do it immediately).
- **WhatsApp order summary** — still sent as before, now also includes the
  chosen payment method and tracking code.
- **Order tracking** (`/track`) — every order gets a tracking code with a
  status timeline (Pending → Confirmed → Shipped → Delivered).
- **Email notifications** — you get an email the moment an order is placed,
  and a second email when a payment screenshot is uploaded (so you know to
  go confirm it).
- **Admin Dashboard** (`/admin`, not linked anywhere public — bookmark the
  URL) — real Supabase Auth login, add/delete catalog items, manage orders
  (change status, view uploaded screenshots, one-click WhatsApp "Notify").

## Build verified

```
npm install
npm run build
```
Confirmed working twice — produces `.vercel/output`, and the built server
was test-run locally: every route responded `200` with no crashes, and the
client bundle was checked to confirm no secret keys leak into it.

## One-time setup

### 1. Run the database migration(s)
Supabase Dashboard → **SQL Editor → New query**:
- **First time setting up?** Paste all of `supabase/migrations/0001_products_orders.sql` → Run. Done — this includes everything (products, orders, payment fields, storage bucket).
- **Already ran 0001 before this update?** Just run `supabase/migrations/0002_payment_fields.sql` instead — it only adds the new payment columns and storage bucket.

If the storage bucket line fails for any reason: Dashboard → **Storage → New bucket** → name it exactly `payment-screenshots` → keep "Public bucket" **OFF**.

### 2. Get your service-role key
Supabase Dashboard → **Project Settings → API** → copy the **`service_role`** secret key (not `anon`/publishable).

### 3. Create the admin account
Supabase Dashboard → **Authentication → Users → Add user** → use the exact email you'll put in `ADMIN_EMAIL` below, set a password. Only this account can use `/admin`.

### 4. Set up email notifications (Resend — free)
1. Sign up at [resend.com](https://resend.com) (free tier is plenty for order emails).
2. **API Keys → Create API Key** → copy it.
3. You can start sending immediately using Resend's test sender
   (`onboarding@resend.dev` — already the default in `.env`), no domain
   verification needed. Add your own domain later in Resend's dashboard
   if you want emails from your own address.

### 5. Fill in your account/payment details
Open `src/lib/payment-config.ts` and replace the placeholder account
title/number for JazzCash, EasyPaisa, and NayaPay with your real details.

### 6. Fill in `.env`
```
SUPABASE_SERVICE_ROLE_KEY="<from step 2>"
ADMIN_EMAIL="<the email from step 3>"
VITE_WHATSAPP_NUMBER="<digits only, e.g. 923001234567>"
RESEND_API_KEY="<from step 4>"
ADMIN_NOTIFY_EMAIL="<where you want order emails sent — can be same as ADMIN_EMAIL>"
EMAIL_FROM="Élara Orders <onboarding@resend.dev>"   # leave as-is unless you verified your own domain in Resend
```

## Deploying

Already builds Vercel-ready (`vite.config.ts` pins the Nitro preset to
`"vercel"`). Push to GitHub, import into Vercel, set **all** the
environment variables above (plus the 3 that were already in `.env` before
this update: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`,
`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID`,
`SUPABASE_PROJECT_ID`) in Vercel's Environment Variables, then deploy.

## How the payment + confirmation flow works

1. Customer fills delivery details, picks a payment method, places the
   order. → **You get an email immediately.** If WhatsApp is set up, a
   pre-filled WhatsApp message also opens.
2. **Cash on Delivery**: nothing else needed — you just prepare the order.
3. **JazzCash / EasyPaisa / NayaPay**: the customer sees your account
   details and an upload button right after placing the order (or later
   via the Track Order page using their tracking code). Once they upload
   a screenshot → **you get a second email** saying the screenshot arrived
   and to go confirm it.
4. You open `/admin` → **Orders** tab, find the order, click "View
   screenshot" to check the payment, then change the **Status** dropdown
   to Confirmed (or whatever fits). Click **Notify** to message the
   customer their new status on WhatsApp.

## Notes

- Payment screenshots are stored in a private Supabase Storage bucket —
  never public. The admin dashboard generates a temporary view link each
  time it loads.
- If email notifications don't seem to arrive: check the deployed
  function's logs in Vercel (Resend errors are logged there), and confirm
  `RESEND_API_KEY` and `ADMIN_NOTIFY_EMAIL`/`ADMIN_EMAIL` are set — the
  site won't crash without them, it just skips sending silently.
