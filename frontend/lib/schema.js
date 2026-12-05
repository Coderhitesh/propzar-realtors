import { mediaUrl, stripHtml, truncate } from './format';

const DAY = { Monday: 'Mo', Tuesday: 'Tu', Wednesday: 'We', Thursday: 'Th', Friday: 'Fr', Saturday: 'Sa', Sunday: 'Su' };

/** Organization + RealEstateAgent (LocalBusiness). Uses only admin-provided facts – no ratings. */
export function organizationSchema(site, seo) {
  const url = seo.siteUrl;
  const c = site.contact || {};
  const sameAs = [c.googleBusinessUrl, ...Object.values(site.social || {})].filter((v) => v && /^https?:\/\//.test(v));
  const logo = site.logo?.url ? mediaUrl(site.logo.url) : `${url}/icon.svg`;

  const business = {
    '@type': ['RealEstateAgent', 'LocalBusiness'],
    '@id': `${url}/#business`,
    name: site.siteName,
    url,
    logo,
    image: site.hero?.images?.[0]?.url ? mediaUrl(site.hero.images[0].url) : logo,
    telephone: c.phone,
    email: c.email,
    foundingDate: site.establishedYear ? String(site.establishedYear) : undefined,
    founder: c.person ? { '@type': 'Person', name: c.person } : undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: c.streetAddress || c.address,
      addressLocality: c.locality || 'Sohna',
      addressRegion: c.region || 'Haryana',
      postalCode: c.postalCode,
      addressCountry: c.country || 'IN',
    },
    areaServed: [
      { '@type': 'City', name: 'New Delhi' },
      { '@type': 'City', name: 'Faridabad' },
      { '@type': 'City', name: 'Ghaziabad' },
      { '@type': 'City', name: 'Gurugram' },
    ],
    sameAs: sameAs.length ? sameAs : undefined,
  };
  if (c.geo?.lat && c.geo?.lng) business.geo = { '@type': 'GeoCoordinates', latitude: c.geo.lat, longitude: c.geo.lng };
  if (c.mapEmbedUrl || c.directionsUrl) business.hasMap = c.directionsUrl || undefined;

  const hours = site.businessHours || {};
  if (hours.mode === '24x7') {
    business.openingHoursSpecification = [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: Object.keys(DAY), opens: '00:00', closes: '23:59' },
    ];
  } else if (hours.mode === 'schedule' && hours.schedule?.length) {
    business.openingHoursSpecification = hours.schedule
      .filter((d) => !d.closed && d.open && d.close)
      .map((d) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: d.day, opens: d.open, closes: d.close }));
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      business,
      {
        '@type': 'WebSite',
        '@id': `${url}/#website`,
        url,
        name: site.siteName,
        publisher: { '@id': `${url}/#business` },
        inLanguage: 'en-IN',
        potentialAction: {
          '@type': 'SearchAction',
          target: { '@type': 'EntryPoint', urlTemplate: `${url}/properties?q={search_term_string}` },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

export function breadcrumbSchema(items, siteUrl) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.label,
      ...(it.href ? { item: `${siteUrl}${it.href}` } : {}),
    })),
  };
}

export function articleSchema(post, siteUrl, site) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt || truncate(stripHtml(post.content), 160),
    image: post.featuredImage?.url ? [mediaUrl(post.featuredImage.url)] : undefined,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    author: { '@type': post.authorName && post.authorName !== site.siteName ? 'Person' : 'Organization', name: post.authorName || site.siteName },
    publisher: { '@id': `${siteUrl}/#business` },
    mainEntityOfPage: `${siteUrl}/blog/${post.slug}`,
    keywords: post.tags?.join(', ') || undefined,
  };
}

/**
 * Residence/listing schema – intentionally no Product/Offer/AggregateRating unless a real
 * price exists (Google penalises invented review/price markup).
 */
export function propertySchema(p, siteUrl) {
  const out = {
    '@context': 'https://schema.org',
    '@type': p.segment === 'commercial' ? 'Place' : 'Residence',
    name: p.title,
    description: p.shortDescription || truncate(stripHtml(p.description), 200),
    url: `${siteUrl}/properties/${p.slug}`,
    image: (p.images || []).slice(0, 6).map((i) => mediaUrl(i.url)),
    address: {
      '@type': 'PostalAddress',
      streetAddress: p.address || p.locality,
      addressLocality: p.location?.name || 'Gurugram',
      addressRegion: 'Haryana',
      addressCountry: 'IN',
    },
  };
  if (p.geo?.lat && p.geo?.lng) out.geo = { '@type': 'GeoCoordinates', latitude: p.geo.lat, longitude: p.geo.lng };
  if (p.amenities?.length) out.amenityFeature = p.amenities.slice(0, 20).map((a) => ({ '@type': 'LocationFeatureSpecification', name: a, value: true }));
  return out;
}

export function faqSchema(faqs = []) {
  const items = faqs.filter((f) => f.question && f.answer);
  if (!items.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  };
}
