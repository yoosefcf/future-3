import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pageSeo, productSeo, productSchema, breadcrumbSchema } from '../src/data/seo.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const siteUrl = (process.env.VITE_SITE_URL || 'https://future-medicale.com').replace(/\/+$/, '');
const apiUrl = (process.env.VITE_API_URL || process.env.PRERENDER_API_URL || 'https://back-future-medicale.vercel.app/api/v1').replace(/\/+$/, '');

const esc = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const abs = (p) => (/^https?:\/\//i.test(p) ? p : `${siteUrl}${p.startsWith('/') ? p : `/${p}`}`);

function head({ title, description, path: routePath, image, type = 'website', noindex = false, jsonLd = null }) {
  const canonical = abs(routePath);
  const imageUrl = image ? abs(image) : `${siteUrl}/og-image.jpg`;
  const lines = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}" />`,
    `<link rel="canonical" href="${canonical}" />`,
    `<meta property="og:type" content="${type}" />`,
    '<meta property="og:site_name" content="Future Medical" />',
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:image" content="${imageUrl}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${esc(title)}" />`,
    '<meta property="og:locale" content="en_EG" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${imageUrl}" />`,
  ];
  if (jsonLd) {
    lines.push(
      `<script type="application/ld+json" id="seo-page-jsonld">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
    );
  }
  return lines.join('\n    ');
}

async function loadProducts() {
  if (!apiUrl) {
    console.log('prerender: no VITE_API_URL set, so the product pages and their sitemap entries were skipped.');
    console.log('prerender: set VITE_API_URL to the API origin (for example https://api.example.com/api) and build again to include them.');
    return null;
  }

  try {
    // The API answers 20 at a time unless a bigger limit is asked for, so keep asking while it says there is more.
    const list = [];
    let page = 1;
    let more = true;

    while (more) {
      const response = await fetch(`${apiUrl}/products?limit=1000&page=${page}`, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(20000),
      });
      if (!response.ok) throw new Error(`the API answered ${response.status}`);
      const payload = await response.json();
      const batch = Array.isArray(payload) ? payload : payload?.data;
      if (!Array.isArray(batch)) throw new Error('the API payload had no products array');
      list.push(...batch);
      more = Boolean(payload?.hasNextPage);
      page += 1;
      if (page > 50) break;
    }

    console.log(`prerender: read ${list.length} products from ${apiUrl}/products`);
    return list;
  } catch (error) {
    console.log(`prerender: could not read products from ${apiUrl}/products (${error.message}).`);
    console.log('prerender: the product pages and their sitemap entries were skipped; the rest of the site was still written.');
    return null;
  }
}

async function loadCategories() {
  try {
    const response = await fetch(`${apiUrl}/categories`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`the API answered ${response.status}`);
    const payload = await response.json();
    const list = Array.isArray(payload) ? payload : payload?.data;
    if (!Array.isArray(list)) throw new Error('the API payload had no categories array');
    return list;
  } catch (error) {
    console.log(`prerender: could not read categories from ${apiUrl}/categories (${error.message}).`);
    console.log('prerender: product pages were written without a category label.');
    return [];
  }
}

const template = await fs.readFile(path.join(dist, 'index.html'), 'utf8');
const start = template.indexOf('<!--seo:start-->');
const end = template.indexOf('<!--seo:end-->');
if (start === -1 || end === -1) {
  throw new Error('index.html is missing the seo markers');
}
const before = template.slice(0, start + '<!--seo:start-->'.length);
const after = template.slice(end);

async function writePage(routePath, block) {
  const html = `${before}\n    ${block}\n    ${after}`;
  const dir = routePath === '/' ? dist : path.join(dist, routePath.replace(/^\/|\/$/g, ''));
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, 'index.html'), html, 'utf8');
}

const staticPages = [pageSeo.home, pageSeo.about, pageSeo.brands, pageSeo.catalog, pageSeo.catalogues, pageSeo.contact];

for (const page of staticPages) {
  await writePage(page.path, head({ ...page, type: 'website' }));
}

await writePage('/register', head({
  path: '/register',
  title: 'Create an account | Future Medical',
  description: 'Create a Future Medical account to keep your contact and delivery details in one place.',
  noindex: true,
}));
await writePage('/login', head({
  path: '/login',
  title: 'Sign in | Future Medical',
  description: 'Sign in to your Future Medical account.',
  noindex: true,
}));
await writePage('/account', head({
  path: '/account',
  title: 'Your profile | Future Medical',
  description: 'Your Future Medical account details.',
  noindex: true,
}));
await writePage('/verify-email', head({
  path: '/verify-email',
  title: 'Email verification | Future Medical',
  description: 'Confirm your Future Medical email address.',
  noindex: true,
}));
await writePage('/reset-password', head({
  path: '/reset-password',
  title: 'New password | Future Medical',
  description: 'Choose a new password for your Future Medical account.',
  noindex: true,
}));
await writePage('/forgot-password', head({
  path: '/forgot-password',
  title: 'Forgot password | Future Medical',
  description: 'Ask for a link to choose a new Future Medical password.',
  noindex: true,
}));
await writePage(pageSeo.dashboard.path, head({ ...pageSeo.dashboard, noindex: true }));
await writePage('/dashboard/login', head({
  ...pageSeo.dashboard,
  path: '/dashboard/login',
  title: 'Sign in | Future Medical',
  description: 'Sign in to manage the Future Medical product catalog.',
  noindex: true,
}));
await fs.writeFile(path.join(dist, '404.html'), `${before}\n    ${head({ ...pageSeo.notFound, noindex: true })}\n    ${after}`, 'utf8');

const products = await loadProducts();
const categories = products ? await loadCategories() : [];
const categoryNames = Object.fromEntries(categories.map((category) => [category._id, category.name]));

function labelFor(product) {
  if (product.category && typeof product.category === 'object' && product.category.name) return product.category.name;
  const id = typeof product.category === 'string' ? product.category : '';
  return (id && categoryNames[id]) || '';
}

let productPages = 0;

if (products) {
  for (const product of products) {
    const label = labelFor(product);
    const seo = productSeo(product, label);
    await writePage(
      seo.path,
      head({
        ...seo,
        type: 'product',
        jsonLd: [
          productSchema(product, label),
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Products', path: '/products' },
            { name: product.name, path: seo.path },
          ]),
        ],
      }),
    );
    productPages += 1;
  }
}

const urls = [
  { loc: '/', priority: '1.0', changefreq: 'weekly' },
  { loc: '/products', priority: '0.9', changefreq: 'weekly' },
  { loc: '/catalogs', priority: '0.7', changefreq: 'monthly' },
  { loc: '/official-brands', priority: '0.7', changefreq: 'monthly' },
  { loc: '/about', priority: '0.6', changefreq: 'monthly' },
  { loc: '/contact', priority: '0.6', changefreq: 'monthly' },
];

const productEntries = (products || []).map((product) => ({
  loc: `/products/${encodeURIComponent(product.reference)}`,
  priority: '0.8',
  changefreq: 'monthly',
}));

const today = new Date().toISOString().slice(0, 10);
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...[...urls, ...productEntries].map(
    (item) =>
      `  <url>\n    <loc>${abs(item.loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${item.changefreq}</changefreq>\n    <priority>${item.priority}</priority>\n  </url>`,
  ),
  '</urlset>',
  '',
].join('\n');

await fs.writeFile(path.join(dist, 'sitemap.xml'), sitemap, 'utf8');
await fs.writeFile(
  path.join(dist, 'robots.txt'),
  ['User-agent: *', 'Allow: /', 'Disallow: /dashboard', 'Disallow: /account', '', `Sitemap: ${abs('/sitemap.xml')}`, ''].join('\n'),
  'utf8',
);

console.log(
  `prerender: ${staticPages.length + 7} static pages and ${productPages} product pages written, sitemap has ${urls.length + productEntries.length} urls.`,
);
