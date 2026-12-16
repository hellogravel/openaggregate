// Diagram pages (/diagrams/<slug>/). The picture comes from gallery/ (built by
// packages/diagrams). A page is built only when its picture exists.
//
// Layers carry no depths here. A depth is added only with a citation to a public
// agency guide (LTAP, extension, DOT, stormwater manual); until every layer has one,
// the page stays out of search (noindex) and out of the sitemap.
export const DIAGRAMS = [
  {
    slug: 'french-drain',
    group: 'Cross sections',
    title: 'French drain diagram: layers and materials',
    short: 'French drain',
    answer: 'A trench lined with fabric, filled with washed stone around a perforated pipe, sloped to an outlet.',
    pictures: ['french-drain'],
    layers: [
      { layer: 'Topsoil or turf cap', material: 'Topsoil' },
      { layer: 'Non-woven geotextile wrap', material: 'Geotextile fabric' },
      { layer: 'Washed clean stone around the pipe', material: 'Washed stone, such as #57' },
      { layer: 'Perforated pipe, holes down', material: 'Perforated drain pipe' },
      { layer: 'Stone bedding under the pipe', material: 'Washed stone, such as #57' },
      { layer: 'Native soil, trench sloped to an outlet', material: 'Native soil' },
    ],
    failures: [
      ['No fabric', 'Fine soil washes into the stone and the drain clogs.'],
      ['No slope', 'Water sits in the pipe instead of leaving it.'],
    ],
  },
  {
    slug: 'gravel-driveway',
    group: 'Cross sections',
    title: 'Gravel driveway cross section: layers and materials',
    short: 'Gravel driveway',
    answer: 'Surface stone over a compacted dense-graded base on prepared soil, crowned so rain runs off the sides.',
    pictures: ['driveway-cross-section', 'driveway-stone-scale'],
    layers: [
      { layer: 'Surface stone', material: 'Clean stone, such as #57' },
      { layer: 'Compacted base', material: 'Road base', href: '/materials/dense-graded-base/' },
      { layer: 'Fabric on soft soil', material: 'Geotextile fabric' },
      { layer: 'Native soil, shaped and compacted', material: 'Native soil' },
    ],
    failures: [
      ['No crown', 'Water stands on the surface and softens the base.'],
      ['Base skipped', 'Surface stone pushes into soft soil and ruts.'],
    ],
  },
  {
    slug: 'paver-base',
    group: 'Cross sections',
    title: 'Paver base diagram: layers and materials',
    short: 'Paver base',
    answer: 'Pavers on a thin bed of concrete sand, over compacted dense-graded base on packed subgrade.',
    pictures: ['paver-base'],
    layers: [
      { layer: 'Pavers with an edge restraint', material: 'Concrete pavers' },
      { layer: 'Bedding sand', material: 'Concrete sand' },
      { layer: 'Compacted base, in lifts', material: 'Road base', href: '/materials/dense-graded-base/' },
      { layer: 'Fabric on wet or clay soil', material: 'Geotextile fabric' },
      { layer: 'Packed subgrade', material: 'Native soil' },
    ],
    failures: [
      ['Thin base', 'Pavers settle and rock under load.'],
      ['Sand as base', 'Sand shifts and washes out; the surface dips.'],
    ],
  },
  {
    slug: 'retaining-wall',
    group: 'Cross sections',
    title: 'Retaining wall drainage diagram: base and backfill',
    short: 'Retaining wall',
    answer: 'Blocks set on a compacted crushed-stone pad in a trench, with drain stone and a pipe behind the wall.',
    pictures: ['retaining-wall'],
    layers: [
      { layer: 'Wall blocks, first course buried', material: 'Segmental wall blocks' },
      { layer: 'Drain stone behind the wall', material: 'Washed stone, such as #57' },
      { layer: 'Fabric between drain stone and soil', material: 'Geotextile fabric' },
      { layer: 'Drain pipe at the base', material: 'Perforated drain pipe' },
      { layer: 'Compacted leveling pad', material: 'Road base', href: '/materials/dense-graded-base/' },
      { layer: 'Retained soil', material: 'Native soil' },
    ],
    failures: [
      ['No drainage', 'Water pressure builds behind the wall and tips it.'],
      ['Sand as base', 'The pad settles unevenly and the wall leans.'],
    ],
  },
  {
    slug: 'trucks-and-loads',
    group: 'Trucks and loads',
    title: 'Gravel trucks and loads: pickup to dump truck',
    short: 'Trucks and loads',
    answer: 'What a load of stone looks like, from a pickup bed to a dump truck, and the access a truck needs.',
    pictures: ['trucks-and-props', 'truck-access', 'volume-scale'],
  },
  {
    slug: 'textures',
    group: 'Textures',
    title: 'Stone texture pictures at true scale',
    short: 'Textures',
    answer: 'Each stone, sand and base drawn at true 1:1 scale next to a coin, from the published size bands.',
    pictures: ['stone-size-ladder', 'scale-references', 'texture-57', 'texture-4', 'texture-67', 'texture-8', 'texture-road-base', 'texture-washed-sand', 'texture-pea-gravel', 'texture-river-rock', 'texture-crushed-concrete', 'texture-decomposed-granite', 'texture-topsoil', 'texture-subgrade-soil', 'texture-mulch', 'texture-geotextile-fabric', 'texture-poured-concrete'],
  },
];

/** A page is indexable only when every layer depth is cited. None are yet. */
export const isIndexable = (d) => Array.isArray(d.layers) && d.layers.length > 0 && d.layers.every((l) => l.depth && l.citation);
