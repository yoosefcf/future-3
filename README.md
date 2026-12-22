# Future Medical — website

React + Vite + Tailwind front end for the Future Medical catalog.

Every product comes from the API at runtime. There is no product list inside the bundle: if the API does not answer, the site says so and shows nothing, it never falls back to saved data.

## Run

```
npm install
npm run dev
```
## Build

```
npm run build
```

Writes `dist/`. The build runs `vite build` and then `scripts/prerender.mjs`, which writes one static HTML file per route (home, about, brands, catalog, contact and every product) with its own title, description, canonical, Open Graph and Twitter tags and Product structured data, plus `sitemap.xml` and `robots.txt`.

```
npm run preview
```

Serves `dist/` on http://localhost:4173.

## Environment

| Name | What |
| --- | --- |
| `VITE_API_URL` | Base URL of the API. Defaults to `https://back-future-medicale.vercel.app/api/v1` when unset. Point it at `http://localhost:4000/api` while working on the backend locally. |
| `VITE_SITE_URL` | Public origin of the site, used for canonical URLs, Open Graph image URLs and the sitemap. Defaults to `https://future-medicale.com`. Set it before building if the site lives on another domain. |

The API must be reachable for the catalog to show anything: the catalogue, the product pages and the featured strip on the home page all read from it. Each of them has a loading state, an error state with a retry, and an empty state for when the API answers with no products.

The build reads the product list from the same API to write the static product pages and the sitemap:

- API reachable: one static page per product with its own title, description, canonical, Open Graph, Twitter and Product structured data, and the product URLs in `sitemap.xml`.
- API not set or not reachable: the build still succeeds and writes the six static pages, skips the product pages and their sitemap entries, and prints why in the console.

The build reads from the same `VITE_API_URL`, so if the API is down at build time the product pages are skipped.

## Structure

```
index.html                  base HTML, Organization + WebSite structured data
scripts/prerender.mjs       static HTML per route, sitemap.xml, robots.txt
src/data/categories.js      the six segments
src/data/brands.js          Trimed (UCMED) and Black & Black Surgical
src/data/seo.js             site URL, per-page titles and descriptions, schema builders
src/components/Seo.jsx      per-route title, meta, canonical, Open Graph, JSON-LD
src/lib/api.js              the only file that talks to the API
src/lib/filters.js          search, filter, sort and URL state
src/pages/                  Home, About, Brands, Catalog, Product, Contact, Dashboard, NotFound
public/products/            product photos, served by the site and referenced by the API records
public/og-image.jpg         1200 x 630 share image
public/sitemap.xml          generated copy of the sitemap
public/robots.txt           crawler rules
```

## Product data

Each product carries `id, slug, title, brand, brandId, category, categoryId, price, currency, rating, badge, sku, inStock, short, description, features[], family, image, images[]`.

`image` is the main photo and `images` is the full set of four. Photos are local files under `/products/`, so nothing is hotlinked.

Prices are quoted per order: every product has `price: 0`, which the site shows as "Price on request". The price filter and the price sort options stay hidden until a product has a price above zero.

## Dashboard

`/dashboard` lists products with a search box, and can add, edit and delete them through the API. Image upload goes to `/api/admin/upload`; the returned URL fills the main image field, and the gallery field takes one URL per line.

The dashboard has no sign-in: anyone with the link can change products.
