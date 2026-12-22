import { site } from './site.js';

const configuredUrl = (import.meta.env && import.meta.env.VITE_SITE_URL) || 'https://future-medicale.com';

export const siteUrl = configuredUrl.replace(/\/+$/, '');

export const shareImage = '/og-image.jpg';

export function absoluteUrl(path = '/') {
  if (/^https?:\/\//i.test(path)) return path;
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${siteUrl}${clean}`;
}

export function currentOrigin() {
  if (typeof window !== 'undefined' && window.location && window.location.origin) {
    return window.location.origin;
  }
  return siteUrl;
}

export const defaultSeo = {
  title: 'Future Medical | Surgical Instruments & Implants in Egypt',
  description:
    'Future Medical is the authorized distributor in Egypt for Trimed (Turkey) liposuction cannulas and craniomaxillofacial fixation systems, and Black & Black Surgical (USA) plastic surgery instruments. Nationwide hospital supply from Cairo.',
  image: shareImage,
};

export const pageSeo = {
  home: {
    title: defaultSeo.title,
    description: defaultSeo.description,
    path: '/',
  },
  about: {
    title: 'About Future Medical | Medical equipment supplier in Cairo',
    description:
      'Future Medical has supplied Egyptian hospitals and clinics with surgical instruments, implants and medical technology since 2017. Meet the team behind the brands we represent.',
    path: '/about',
  },
  brands: {
    title: 'Official Brands | Trimed and Black & Black Surgical in Egypt',
    description:
      'The brands Future Medical represents in Egypt: Trimed (UCMED) lipoplasty and CMF fixation systems from Turkey, and Black & Black Surgical plastic surgery instruments from the USA.',
    path: '/official-brands',
  },
  catalog: {
    title: 'Products | Surgical instruments supplied in Egypt',
    description:
      'Every instrument Future Medical supplies in Egypt, with specifications, clinical uses and the full manufacturer reference for each one. Ask for a quotation on any item.',
    path: '/products',
  },
  catalogues: {
    title: 'Catalogs | PDF downloads from Future Medical',
    description:
      'Download the Future Medical catalogs as PDF: Black & Black Surgical plastic surgery and liposuction portfolios, and Trimed craniomaxillofacial and lipoplasty ranges.',
    path: '/catalogs',
  },
  contact: {
    title: 'Contact Future Medical | Cairo, Egypt',
    description:
      'Talk to Future Medical about instruments, quotations and hospital supply in Egypt. WhatsApp, phone and email, with delivery nationwide.',
    path: '/contact',
  },
  notFound: {
    title: 'Page not found | Future Medical',
    description: 'This page is not part of the Future Medical site.',
    path: '/404',
    noindex: true,
  },
  dashboard: {
    title: 'Product dashboard | Future Medical',
    description: 'Internal product management for the Future Medical catalog.',
    path: '/dashboard',
    noindex: true,
  },
};

export function productSeo(product, categoryLabel = '') {
  const description = product.shortDescription
    ? `${product.shortDescription} Supplied in Egypt by Future Medical, REF ${product.reference}.`
    : `${product.name}${categoryLabel ? ` (${categoryLabel})` : ''} from ${product.manufacturer}, supplied in Egypt by Future Medical. REF ${product.reference}.`;
  const main = (product.images || [])[0];
  return {
    title: `${product.name} | ${product.manufacturer} ${product.reference}`,
    description: description.length > 300 ? `${description.slice(0, 297)}...` : description,
    path: `/products/${encodeURIComponent(product.reference)}`,
    image: (main && main.url) || shareImage,
    type: 'product',
  };
}

export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${siteUrl}/#organization`,
  name: site.name,
  url: siteUrl,
  logo: absoluteUrl('/logo.png'),
  image: absoluteUrl(shareImage),
  description: site.description,
  foundingDate: site.founded,
  email: site.email,
  telephone: site.phone.display,
  address: {
    '@type': 'PostalAddress',
    addressLocality: site.location.city,
    addressCountry: 'EG',
  },
  areaServed: {
    '@type': 'Country',
    name: 'Egypt',
  },
  sameAs: site.socials.map((item) => item.href),
};

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${siteUrl}/#website`,
  name: site.name,
  url: siteUrl,
  publisher: { '@id': `${siteUrl}/#organization` },
  inLanguage: 'en',
};

export function productSchema(product, categoryLabel = '') {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.shortDescription || undefined,
    sku: product.reference,
    mpn: product.manufacturerRef || product.reference,
    brand: {
      '@type': 'Brand',
      name: product.manufacturer,
    },
    category: categoryLabel || undefined,
    url: absoluteUrl(`/products/${encodeURIComponent(product.reference)}`),
    image: (product.images || []).map((image) => absoluteUrl(image.url)).filter(Boolean),
  };

  const amount = product.price && product.price.amount;
  if (amount > 0) {
    schema.offers = {
      '@type': 'Offer',
      price: amount,
      priceCurrency: product.price.currency || 'USD',
      availability: product.price.isOnRequest
        ? 'https://schema.org/PreOrder'
        : 'https://schema.org/InStock',
      url: absoluteUrl(`/products/${encodeURIComponent(product.reference)}`),
      seller: { '@id': `${siteUrl}/#organization` },
    };
  }

  return schema;
}

export function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
