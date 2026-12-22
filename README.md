# Future Medical — website

React + Vite + Tailwind front end for the Future Medical catalog, built against the Express API in `back.zip`.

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
| `VITE_API_URL` | Base URL of the API, including the `/api/v1` mount. Defaults to `https://back-future-medicale.vercel.app/api/v1`. Point it at `http://localhost:5000/api/v1` while working on the backend locally. |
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
src/lib/products.js         reads the API product shape: _id, reference, category, price, images
src/lib/filters.js          search, filter, sort and URL state
src/pages/                  Home, About, Brands, Catalog, Product, Contact, Dashboard, NotFound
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
- Prices are quoted per order. A product with `price.isOnRequest` true, or no amount, shows "Price on request", and the price sort options stay hidden until at least one product has a price.

The catalog's brand filter is built from the `manufacturer` values on the products, and the segment filter from `GET /categories` matched against each product's category id. Neither is hardcoded.

## Dashboard

`/dashboard` lists products with a search box, and adds, edits and deletes them through the API:

- create: `POST /products`
- update: `PUT /products/:id`
- delete: `DELETE /products/:id`

Create and update send `multipart/form-data`, because the API reads the body through multer and uploads whatever arrives in the `images` field (JPEG, PNG or WebP, up to 10 files of 5 MB each). Nested fields go over as dotted names, which the API casts into the schema: `price.amount`, `price.currency`, `price.isOnRequest`, `specifications.diameter` and so on. `features` and `clinicalUses` are repeated fields, one line each.

Images can only be added by upload: the API replaces the stored `images` array with the uploaded files, so the form has no image URL field. Deleting an image sends its URL in `imagesToDelete`, which the API removes from the record and from the media host.

The dashboard has no sign-in, because the API's admin routes have none: anyone with the URL can change products.

Things the API cannot do from this dashboard, and what to do instead:

- **FAQs** (`faqs`) cannot be written: multipart cannot carry an array of objects, and index paths cannot remove an entry. Products created here have no FAQ block.
- **Related products** cannot be chosen here either, for the same reason; the array can only be replaced whole.
- **Emptying `features` or `clinicalUses`** is not possible: an empty list cannot be expressed in multipart, so the previous list stays. Replacing the list with new lines works.
- **Clearing a barcode** is skipped on purpose, because `specifications.barcode` is a unique sparse field and an empty string would collide with any other empty one.
- **Renaming a reference** does not move the product's existing images: they keep their old URLs, while new uploads land in a folder named after the new reference. The old folder is left behind.
- **Categories** cannot be created here; the category select lists what `GET /categories` returns. `POST /categories` on the API takes JSON and can seed new ones.
- **Contact form**: the API has no `/contact` route, so the form on `/contact` shows its "could not be sent, please WhatsApp" state. It needs a route on the backend or a different delivery method.
