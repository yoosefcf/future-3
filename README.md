# Future Medical website

React + Vite + Tailwind front end for the Future Medical catalog, built against the supplied Future Medical Express API.

Every product and category comes from the API at runtime. There is no product list inside the bundle: if the API does not answer, the site says so and shows nothing, it never falls back to saved data.

## Run

```
npm install
npm run dev
```

Dev server on http://localhost:5173.

## Build

```
npm run build
```

Writes `dist/`. The build runs `vite build` and then `scripts/prerender.mjs`, which writes one static HTML file per route (home, about, brands, catalog, catalogs, contact and every product) with its own title, description, canonical, Open Graph and Twitter tags and Product structured data, plus `sitemap.xml` and `robots.txt`.

```
npm run preview
```

Serves `dist/` on http://localhost:4173.

## Environment

| Name | What |
| --- | --- |
| `VITE_API_URL` | Base URL of the API, including the `/api/v1` mount. Defaults to `https://back-future-medicale.vercel.app/api/v1`. Point it at `http://localhost:5000/api/v1` while working on the backend locally. Match the port to the one your backend listens on. |
| `VITE_SITE_URL` | Public origin of the site, used for canonical URLs, Open Graph image URLs and the sitemap. Defaults to `https://future-medicale.com`. Set it before building if the site lives on another domain. |

The API must be reachable for the catalog to show anything: the catalogue, the product pages and the featured strip on the home page all read from it. Each of them has a loading state, an error state with a retry, and an empty state for when the API answers with no products.

The build reads the product list from the same API to write the static product pages and the sitemap:

- API reachable: one static page per product with its own title, description, canonical, Open Graph, Twitter and Product structured data, and the product URLs in `sitemap.xml`.
- API not set or not reachable: the build still succeeds and writes the static pages, skips the product pages and their sitemap entries, and prints why in the console.

The API answers CORS only for the origins listed in `src/config/app.js` on the backend (`localhost:5173`, `future-medicale.com`, `www.future-medicale.com` and two Vercel preview hosts). A site served from any other origin cannot read the API until that origin is added there.

## Structure

```
index.html                  base HTML, Organization + WebSite structured data
scripts/prerender.mjs       static HTML per route, sitemap.xml, robots.txt
src/data/categories.js      the six segments shown as editorial content on the home page
src/data/brands.js          Trimed (UCMED) and Black & Black Surgical
src/data/seo.js             site URL, per-page titles and descriptions, schema builders
src/components/Seo.jsx      per-route title, meta, canonical, Open Graph, JSON-LD
src/components/HeroInstrument.jsx  the earlier drawn hero visual, no longer imported
src/lib/api.js              the only file that talks to the API
src/lib/products.js         reads the API product shape: _id, reference, category, images
src/lib/filters.js          search, filter, sort and URL state
src/lib/session.jsx         session, sign-in, restore, logout, profile and password writes
src/lib/user.js             initials, first name and the post sign-in landing page
src/components/dashboard/CategoryManager.jsx  category list, form and delete
src/pages/                  public pages, Register, SignIn, ForgotPassword, ResetPassword, VerifyEmail, Account, Dashboard, DashboardAccess, NotFound
public/brands/              manufacturer logos
public/media/hero-instrument-set.jpg  home hero photo, Trimed set with lid, 1152 x 864
public/og-image.jpg         1200 x 630 share image
```

## Product data

The API returns products inside an envelope, `{ success, count, data }` for the list and `{ success, data }` for one product, and the front end reads `data`. A product looks like this:

```
_id, name, reference, manufacturer, manufacturerRef, family,
category {_id, name, slug} (a bare id when not populated),
price {amount, currency, isOnRequest}, availability,
images [{url, viewType, alt}], shortDescription, features[], clinicalUses[],
cleaningInstructions, specifications {ref, diameter, length, tip, connection, use, material, reprocessing, barcode},
faqs [{question, answer}], relatedProducts [_id], createdAt, updatedAt
```

- `reference` is the public key: product pages live at `/products/<reference>`. There is no slug on products.
- `category` is a reference to the categories collection. When it arrives as an object the site shows its name; when it arrives as a bare id the site looks it up in `GET /categories`.
- `images[].url` is an absolute URL on the media host, used as given.
- `relatedProducts` holds ids: the product page fetches up to four of them by id and hides the block when none resolve.
- Prices are not displayed anywhere on the public site. The API still returns `price`, and the stored values are untouched; the catalogue still offers price ordering, which sorts on the stored amount without printing it.

The catalog's brand filter is built from the `manufacturer` values on the products, and the segment filter from `GET /categories` matched against each product's category id. Neither is hardcoded.

## Dashboard

1. Run the auth-enabled backend, confirm the frontend's `VITE_API_URL`, and start the frontend. If the frontend's origin is not already allowed, add it to the backend's CORS allowlist. The local dev URL is `http://localhost:5173`.
2. Use an active account with `role: "admin"`. New registrations have `role: "user"`. An authorized database owner should change only the intended account's role in the backend's `users` collection. There is no admin promotion in the frontend.
3. Open `/dashboard`. Signed-out visitors go to `/dashboard/login`; signed-in users without the admin role see an access message. Public pages, including `/products` and `/catalogs`, do not need an account.
4. To add a product, enter its name, unique reference, manufacturer and category. At least one active category must exist. If the list is empty, an admin can add a category through the backend first. Category reads are public; category writes require admin access.

The frontend restores the dashboard session with `GET /auth/me`. Login stores the bearer token in the current tab's session storage, never the password. Every protected call sends that bearer token. Logout calls `POST /auth/logout` and clears the local session. A 401 on a protected call clears the session and shows the API error on the sign-in page.

## Accounts

The navbar carries the account state on every page. Signed out it shows the page links with Sign in and Create account.

Signed in, the page links step aside for the two things an account needs, and what appears depends on the role the API returns:

| | Centre of the header | Right of the header |
| --- | --- | --- |
| Customer (`role: "user"`) | My profile, Logout | Avatar and name, plus Verify email while the address is unconfirmed |
| Admin (`role: "admin"`) | Dashboard, Logout | Avatar, name, an Admin tag, plus Verify email while the address is unconfirmed |

The header is the first element on every page and its background is solid, so nothing renders above it and no page content shows through it while scrolling. The avatar and name are one link to `/account` in both cases, with no dropdown. Logout calls `POST /auth/logout`, clears the session and returns to the home page. Verify email re-sends through `POST /auth/resend-verification` and reports the result next to the button. The mobile drawer carries the same states: the profile card with the Admin tag when it applies, Verify email, then the same two rows in place of the page links.

After signing in the visitor lands by role: an admin on `/dashboard`, everyone else on `/account`.

Signing in sends the visitor to the page their role belongs to: an admin lands on `/dashboard`, everyone else on `/account`. The same rule applies on the admin entry at `/dashboard/login`.

| Route | What it does |
| --- | --- |
| `/register` | `POST /auth/register` with name, email, an optional phone and password. Checks run before sending: name 2 to 50 characters, a valid email, phone up to 20 characters, password at least 8 characters, and the two passwords matching. The API's own message is shown as it arrives, so a duplicate address reads "Email already registered". Registration sends a verification email, so the page confirms the account and tells the visitor to open the link and then sign in. It does not start a session. A Resend the link action posts to `POST /auth/resend-verification`. |
| `/login` | `POST /auth/login` for any account, admin or customer. Sends the visitor on to the page they asked for, or to `/account`. The admin entry at `/dashboard/login` is unchanged. |
| `/verify-email/:token` | Calls `GET /auth/verify-email/:token` on open and shows one of three states: checking, verified, or the API's own error. A link works once and expires after 24 hours, so a second visit shows "Invalid or expired verification token" with a link to sign in. |
| `/forgot-password` | Reached from the sign-in page. Takes an email address and posts it to `POST /auth/forgot-password`, then confirms with the same message whether or not the address has an account: "if that address has a Future Medical account, the reset link is on its way". The API's 404 for an unknown address is swallowed on purpose so the page never says which emails exist; other errors, such as the rate limiter, are shown as they arrive. |
| `/reset-password/:token` | A new password and confirmation, posted to `POST /auth/reset-password/:token` as `{ password }`. The API's errors are shown as they arrive, including "Invalid or expired reset token". On success the visitor is sent to sign in with the new password; the token the endpoint returns is not used. |
| `/account` | `GET /auth/me` on open, then `PATCH /auth/profile` for name, phone, date of birth, gender, bio and the delivery address list, and `PATCH /auth/change-password` with the current and the new password. A wrong current password shows the API message and keeps the session. A successful password change swaps in the fresh token the API returns, so the visitor stays signed in. |

Email and role are shown on the profile but not editable there: the API's profile update accepts name, phone, dateOfBirth, gender, bio and addresses only, and it does not accept an avatar either. Addresses are only sent when the address section was touched, so saving a name never rewrites the saved addresses. The account pages are `noindex` and stay out of the sitemap.

`/verify-email/:token` and `/reset-password/:token` carry a token in the path, so they cannot be written as static files. `vercel.json` rewrites both to `index.html`; on another host, add the same two rewrites, or the emailed links land on the 404 page.

The verification email is built by the backend from `${FRONTEND_URL}/verify-email/<token>`, so `FRONTEND_URL` on the server must be this site's origin.

Password reset is wired end to end on the front end and waits on one thing from the server: mail. The backend generates the token, stores its hash with a one-hour expiry and returns `resetUrl` in the response, but sends nothing, and the URL it builds points at the API's POST route rather than this site. For the flow to reach a person, the server has to send an email carrying `${FRONTEND_URL}/reset-password/<token>`. The front end never displays `resetUrl`. The admin entry at `/dashboard/login` links to the same `/forgot-password` page, so there is one reset route for both roles.

### Categories

The dashboard has two tabs, Products and Categories. The Categories tab lists every active category with its parent and state, and creates, edits and deletes them through `POST /categories`, `PUT /categories/:id` and `DELETE /categories/:id`. The slug is generated by the server, so the form never sends one. Errors come back as the API words them, including "Category name or slug already exists" and "Cannot delete category. It is used by N product(s)." A delete is a soft delete on the server, and `GET /categories` only returns active categories, so a deleted category leaves both the catalog and this list. The product form's category picker reads the same list and refreshes as soon as a category is created, edited or deleted.

Product writes use `POST /products`, `PUT /products/:id`, and `DELETE /products/:id`. Create and edit send multipart form data. Optional uploads use `images` (up to 10 JPEG, PNG or WebP files per request, up to 5 MB each). Specifications use nested fields (`specifications[ref]` and so on), and repeating values use array fields (`features[]`, `clinicalUses[]` and `imagesToDelete[]`). One value is still an array. New images are appended on edit, and only images marked for removal are removed from the product. The dashboard refreshes the product list after a successful write. If saving succeeds but the refresh fails, the dashboard says so rather than asking you to save again.

### Backend notes

- Leave password reset off for this version of the backend. Its forgot-password route claims email was sent but does not send it, and it returns the reset link in the response. Fix or disable that route on the server before putting authentication into production. For real email recovery, also provide a reset page that submits the new password using the API's reset route. The frontend here only handles the request for the email and never displays the returned link.
- The supplied backend archive contains a `.env` file. Keep it out of shared archives and source control. Rotate credentials if the file was shared outside its intended audience. This frontend archive contains only `.env.example`.
- The current API keeps existing image URLs when a product reference changes; the new reference determines where new images are uploaded. A blank features or clinical uses list isn't sent by the form, so it does not clear a previously saved list. FAQs and related products are not edited in this dashboard.
- The API has no `/contact` route, so the contact form does not post anywhere: it composes a mail draft to the site address in the visitor's own mail app, with the fields already written, and offers WhatsApp as the fallback. If a `POST /contact` route is added later, the form can go back to posting and showing a sent state.
