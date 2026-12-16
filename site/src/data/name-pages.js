// Name pages (/names/<slug>/). Gate: each name is a cited agency spec designation in a
// material record. A slug may cover several states when they share a name (Class 5).
// `related` lists other designations in the same table, shown side by side.
export const NAME_PAGES = [
  { slug: '21a', name: '21A', specs: ['us-va-21a'], related: ['us-va-21b'] },
  { slug: '21aa', name: '21AA', specs: ['us-mi-21aa'], related: ['us-mi-22a'] },
  { slug: 'ca-6', name: 'CA 6', specs: ['us-il-ca-6'], related: [] },
  { slug: 'class-5', name: 'Class 5', specs: ['us-mn-class-5', 'us-nd-class-5'], related: ['us-mn-class-6'] },
  { slug: 'dga', name: 'DGA', specs: ['us-ky-dga', 'us-nj-dga'], related: ['us-ky-csb'] },
  { slug: 'gab', name: 'GAB', specs: ['us-md-gab', 'us-fl-gab'], related: ['us-md-cr-6'] },
  { slug: 'cr-6', name: 'CR-6', specs: ['us-md-cr-6'], related: ['us-md-gab'] },
  { slug: 'abc', name: 'ABC', specs: ['us-nc-abc'], related: [] },
  { slug: '2a', name: '2A', specs: ['us-pa-2a'], related: [] },
  { slug: 'utbc', name: 'UTBC', specs: ['us-ut-utbc'], related: [] },
  { slug: 'csbc', name: 'CSBC', specs: ['us-wa-csbc'], related: [] },
];

export const nameSlugForSpec = (key) => NAME_PAGES.find((p) => p.specs.includes(key))?.slug;
