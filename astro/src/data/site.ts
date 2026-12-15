export const SITE = {
  title: 'Jamie Robertson Joiners',

  // Registered company details (Companies House SC530240). The Companies
  // (Trading Disclosures) Regulations require the registered name, number,
  // place of registration and registered office to appear on the website.
  legalName: 'Jamie Robertson Joiners Ltd',
  companyNumber: 'SC530240',
  url: 'https://jrobertson-joiners.co.uk',
  description: 'Joinery-led building contractor in Stirling since 2016. Kitchens, loft conversions, extensions and full contract builds in Stirling, Clackmannanshire and the Trossachs.',
  author: 'Jamie Robertson',
  foundingYear: 2016,
  email: 'info@jrobertson-joiners.co.uk',

  // Phone — keep these in sync. `phone` is the human-readable display string,
  // `phoneTel` is the E.164 value used for tel: links and structured data.
  phone: '07917 113 063',
  phoneTel: '+447917113063',

  // Opening hours as shown on the site. Keep in step with
  // openingHoursSpecification in components/schema/OrganizationSchema.astro.
  hours: 'Mon–Fri 8am–6pm · Sat 9am–1pm',

  // WhatsApp. `whatsappText` pre-fills the message to lower the barrier.
  whatsappUrl: 'https://wa.me/447917113063',
  whatsappText: "Hi Jamie, I'd like a quote for ",

  // Contact form backend (Formspree — the static site has no server).
  formspreeUrl: 'https://formspree.io/f/mjkdyrzo',

  // Single source of truth for the business location (used in geo meta tags
  // and the LocalBusiness/GeoCircle structured data).
  geo: {
    lat: '56.15516',
    lng: '-4.12703',
    region: 'GB-STG',
    placename: 'Stirling',
  },

  social: {
    facebook: 'https://www.facebook.com/jrobertsonjoiners2016',
    // Google Business Profile (Maps listing). CID 18017712051953383308,
    // Place ID ChIJ5YN8xUzQQWkRjLf0OabFC_o.
    google: 'https://maps.google.com/?cid=18017712051953383308',
  },

  // "Write a review" deep link for the Google Business Profile.
  googleReviewUrl: 'https://g.page/r/CYy39DmmxQv6EBM/review',

  // Google Analytics 4 measurement ID, e.g. 'G-XXXXXXXXXX'. Leave empty to
  // disable analytics: no tag is rendered, the privacy policy says no
  // analytics runs, and the CSP does not allow the Google hosts.
  gaMeasurementId: 'G-R33LZFKRGS',
};

/** Absolute URL helper, e.g. absUrl('/contact/') -> 'https://.../contact/'. */
export const absUrl = (path = '') => `${SITE.url}${path}`;

/** Canonical @id for the Organization node that other schemas reference. */
export const ORG_ID = `${SITE.url}/#organization`;

/** Pre-filled WhatsApp deep link. */
export const whatsappHref = `${SITE.whatsappUrl}?text=${encodeURIComponent(SITE.whatsappText)}`;

export const MENU_LINKS = [
  { label: 'Services', href: '/services/' },
  { label: 'Portfolio', href: '/portfolio/' },
  { label: 'Areas', href: '/areas/' },
  { label: 'About', href: '/about/' },
  { label: 'Contact', href: '/contact/' }, // Contact is usually last
];
