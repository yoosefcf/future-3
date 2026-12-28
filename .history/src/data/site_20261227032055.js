export const site = {
  name: 'Future Medical',
  founded: '2017',
  tagline: 'Precision instruments for master surgeons',
  description:
    'Future Medical is the trusted bridge connecting Egyptian healthcare providers with world-class surgical equipment, implants and medical technology.',

  phone: {
    display: '+20 104 006 2519',
    tel: '+201040062519',
  },

  whatsapp: {
    number: '201040062519',
    display: '0104 006 2519',
    message: 'Hello Future Medical, I would like to ask about your surgical instruments.',
  },

  email: 'info@future-medicale.com',

  location: {
    city: 'Cairo',
    country: 'Egypt',
    lines: ['Head office — Cairo, Egypt'],
    note: 'Nationwide hospital supply across all governorates.',
    mapQuery: 'Cairo, Egypt',
    mapUrl: null,
  },

  hours: [
    { days: 'Sunday – Thursday', time: '9:00 AM – 6:00 PM' },
    { days: 'Saturday', time: '10:00 AM – 2:00 PM' },
    { days: 'Friday', time: 'Closed' },
  ],
  hoursConfirmed: false,
  hoursNote: 'Confirm the real opening hours before launch.',

  socials: [
    { label: 'Facebook', href: 'https://www.facebook.com/share/176TYG6xbX/' },
    { label: 'Instagram', href: 'https://www.instagram.com/_future_medical' },
  ],

  nav: [
    { label: 'Home', to: '/' },
    { label: 'About', to: '/about' },
    { label: 'Official Brands', to: '/official-brands' },
    { label: 'Products', to: '/products' },
    { label: 'Catalogs', to: '/catalogs' },
    { label: 'Contact', to: '/contact' },
  ],

  stats: [
    { value: '2017', label: 'Trusted since' },
    { value: '2', label: 'Exclusive global brands' },
    { value: '6', label: 'Specialized segments' },
    { value: 'Egypt', label: 'Nationwide hospital supply' },
  ],

  contactMethods: [
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      value: '0104 006 2519',
      note: 'Fastest reply — send a product name or a photo of what you need.',
      href: null,
      kind: 'whatsapp',
      primary: true,
    },
    {
      id: 'phone',
      label: 'Sales hotline',
      value: '+20 104 006 2519',
      note: 'Sunday to Thursday, working hours.',
      href: 'tel:+201040062519',
      kind: 'phone',
    },
    {
      id: 'email',
      label: 'Email',
      value: 'info@future-medicale.com',
      note: 'Quotations, compliance sheets and tender documents.',
      href: 'mailto:info@future-medicale.com',
      kind: 'email',
    },
  ],
};

export function whatsappLink(message) {
  const text = message || site.whatsapp.message;
  return `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(text)}`;
}

export const mailLink = `mailto:${site.email}`;
export const mapsLink =
  site.location.mapUrl ||
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    site.location.mapQuery || `${site.location.city}, ${site.location.country}`,
  )}`;
export const telLink = `tel:${site.phone.tel}`;
