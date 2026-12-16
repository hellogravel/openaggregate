// Site-wide settings for search engines and analytics. MIT licensed.

/**
 * Google Analytics 4 measurement ID (G-XXXXXXXXXX) for openaggregate.org, in the
 * Hello Gravel Google account (property "OpenAggregate"). Empty means no tag is rendered.
 * Configured with Google signals and ad personalisation off.
 */
export const GA_ID = 'G-6CPC3SN5XG';

/** The publisher, as schema.org Organization. Hello Gravel maintains the site. */
export const ORG = {
  '@type': 'Organization',
  '@id': 'https://openaggregate.org/#org',
  name: 'OpenAggregate',
  url: 'https://openaggregate.org/',
  logo: 'https://openaggregate.org/icon-512.png',
  sameAs: ['https://github.com/hellogravel/openaggregate'],
  parentOrganization: { '@type': 'Organization', name: 'Hello Gravel' },
};
