// Diagram pages (/diagrams/<slug>/). The picture comes from gallery/ (built by
// packages/diagrams). A page is built only when its picture exists.
//
// A depth is added only with a citation to a public agency guide (LTAP, extension, DOT,
// stormwater manual). Until every layer of a page has one, the page stays out of search
// (noindex) and out of the sitemap. gallery/SOURCES.md has the links for each guide.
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
    slug: 'dry-well',
    group: 'Cross sections',
    title: 'Dry well diagram: stone, fabric and depth',
    short: 'Dry well',
    answer: 'A pit about 3 feet deep filled with washed stone, lined with fabric, that takes roof water and lets it soak into the soil.',
    pictures: ['dry-well'],
    layers: [
      { layer: 'Planting soil over a buried well', material: 'Topsoil', depth: '6 in', citation: 'NH DES, Soak Up the Rain, Dry Well guide' },
      { layer: 'Fabric on the sides and over the stone', material: 'Non-woven geotextile fabric', depth: 'One layer', citation: 'NH DES, Soak Up the Rain, Dry Well guide' },
      { layer: 'Stone fill', material: 'Washed stone, 1/2 to 1 1/2 in', depth: 'About 3 ft (typical well 3 ft × 3 ft × 3 ft)', citation: 'NH DES, Soak Up the Rain, Dry Well guide' },
      { layer: 'Soil under the well', material: 'Native soil', depth: 'Must drain at least 1/2 in an hour', citation: 'NH DES, Soak Up the Rain, Dry Well guide' },
    ],
    failures: [
      ['Slow soil', 'Water stands in the well and backs up into the gutter.'],
      ['No fabric', 'Soil washes into the stone and fills the gaps that hold water.'],
    ],
  },
  {
    slug: 'septic-trench',
    group: 'Cross sections',
    title: 'Septic absorption trench diagram: gravel and pipe',
    short: 'Septic trench',
    answer: 'A perforated pipe in a bed of washed gravel, covered with a barrier and soil, that spreads tank water into the ground. The numbers shown are Iowa\'s; each state sets its own.',
    pictures: ['septic-trench'],
    layers: [
      { layer: 'Soil over the pipe', material: 'Native soil', depth: 'At least 6 in', citation: 'Iowa Administrative Code 567—69.9(3)' },
      { layer: 'Barrier over the gravel', material: 'Drainage fabric or another approved barrier', depth: 'One layer', citation: 'Iowa Administrative Code 567—69.9(4)' },
      { layer: 'Gravel around and over the pipe', material: 'Washed gravel, 3/4 to 2 1/2 in', href: '/materials/drainage-aggregate/', depth: 'Enough to cover a pipe at least 4 in across', citation: 'Iowa Administrative Code 567—69.9(4)' },
      { layer: 'Gravel under the pipe', material: 'Washed gravel, 3/4 to 2 1/2 in', href: '/materials/drainage-aggregate/', depth: 'At least 6 in', citation: 'Iowa Administrative Code 567—69.9(4)' },
      { layer: 'Trench', material: 'Native soil', depth: '24 to 36 in wide; no deeper than 36 in, 18 to 24 in recommended', citation: 'Iowa Administrative Code 567—69.9(3) and (4)' },
      { layer: 'Soil under the trench', material: 'Native soil', depth: 'At least 36 in to groundwater or rock', citation: 'Iowa Administrative Code 567—69.9(1)' },
    ],
    failures: [
      ['Dirty gravel', 'Clay and fines on the stone seal the trench bottom.'],
      ['Driving over it', 'Traffic packs the soil and crushes the pipe.'],
    ],
  },
  {
    slug: 'driveway-culvert',
    group: 'Cross sections',
    title: 'Driveway culvert diagram: bedding and cover',
    short: 'Driveway culvert',
    answer: 'A pipe set on a bed of stone in the ditch line, with stone packed around and over it under the driveway. The numbers shown are one Ohio county\'s; ask the road owner for yours.',
    pictures: ['driveway-culvert'],
    layers: [
      { layer: 'Stone cover over the pipe', material: '#57 crushed limestone or Item 304 stone', href: '/materials/57-stone/', depth: 'At least 12 in', citation: 'Stark County Engineer (Ohio), driveway and culvert permit specifications, rev. Jan. 8, 2026' },
      { layer: 'Culvert pipe', material: 'Plastic, concrete or metal pipe', depth: 'At least 12 in across and 30 ft long', citation: 'Stark County Engineer (Ohio), driveway and culvert permit specifications, rev. Jan. 8, 2026' },
      { layer: 'Stone bedding under the pipe', material: '#57 crushed limestone or Item 304 stone', href: '/materials/57-stone/', depth: 'At least 6 in', citation: 'Stark County Engineer (Ohio), driveway and culvert permit specifications, rev. Jan. 8, 2026' },
    ],
    failures: [
      ['Thin cover', 'Wheel loads reach the pipe and crush it.'],
      ['Pipe set too high', 'Water ponds in the ditch and goes around the pipe.'],
    ],
  },
  {
    slug: 'construction-entrance',
    group: 'Cross sections',
    title: 'Construction entrance diagram: stone size and depth',
    short: 'Construction entrance',
    answer: 'A pad of coarse stone over fabric where trucks leave a site, so mud comes off the tires before the road. The numbers shown are Ohio EPA\'s.',
    pictures: ['construction-entrance'],
    layers: [
      { layer: 'Stone pad', material: 'Coarse stone, 1 1/2 to 2 1/2 in (ODOT No. 2)', href: '/materials/2-stone/', depth: 'At least 6 in; 10 in for heavy use', citation: 'Ohio EPA, Rainwater and Land Development, Ch. 5.2 (May 2025)' },
      { layer: 'Fabric over the whole subgrade', material: 'Geotextile fabric', depth: 'One layer', citation: 'Ohio EPA, Rainwater and Land Development, Ch. 5.2 (May 2025)' },
      { layer: 'Pad size', material: 'Subgrade with topsoil removed', depth: 'At least 70 ft long (30 ft on a home lot under 1 acre) and 12 ft wide', citation: 'Ohio EPA, Rainwater and Land Development, Ch. 5.2 (May 2025)' },
    ],
    failures: [
      ['Stone too small', 'It packs smooth and stops cleaning the tires.'],
      ['No fabric', 'Stone sinks into soft ground under truck traffic.'],
    ],
  },
  {
    slug: 'livestock-pad',
    group: 'Cross sections',
    title: 'Livestock heavy-use pad diagram: fabric and stone layers',
    short: 'Livestock pad',
    answer: 'Fabric on firm soil, a thick layer of coarse crushed stone, and a thin crowned layer of fine stone on top, for feeding areas and gateways.',
    pictures: ['livestock-pad'],
    layers: [
      { layer: 'Fine stone surface, crowned', material: 'Fine crushed stone, such as lime screenings', href: '/materials/stone-screenings/', depth: 'At least 2 in', citation: 'Penn State Extension, Heavy Use Area Pads for Cattle' },
      { layer: 'Coarse stone base', material: 'Coarse crushed stone, such as #57', href: '/materials/57-stone/', depth: '6 to 8 in; 8 in where equipment drives', citation: 'Penn State Extension, Heavy Use Area Pads for Cattle' },
      { layer: 'Fabric on the soil', material: 'Non-woven geotextile fabric', depth: 'One layer', citation: 'Penn State Extension, Heavy Use Area Pads for Cattle' },
      { layer: 'Firm soil, sod and mud removed', material: 'Native soil', depth: 'Pad reaches 12 ft past the feeder', citation: 'Penn State Extension, Heavy Use Area Pads for Cattle' },
    ],
    failures: [
      ['No fabric', 'Stone and mud mix, and the mud comes back.'],
      ['Dug too deep', 'The pad sits low and holds water like a pond.'],
    ],
  },
  {
    slug: 'stone-lined-ditch',
    group: 'Cross sections',
    title: 'Stone-lined ditch diagram: when to use stone and what size',
    short: 'Stone-lined ditch',
    answer: 'A roadside ditch lined with stone so fast water does not cut it deeper. Vermont lines ditches with stone at slopes of 8% and steeper.',
    pictures: ['stone-lined-ditch'],
    layers: [
      { layer: 'Stone lining', material: 'Stone fill, 12 in minus (pieces 1 to 12 in, at least half 4 in or larger)', href: '/materials/riprap/', depth: 'Kept below the road shoulder', citation: 'Vermont Better Roads Manual (2024)' },
      { layer: 'Ditch', material: 'Native soil', depth: 'Stone in the bottom at least 2 ft below the shoulder', citation: 'Vermont Better Roads Manual (2024)' },
      { layer: 'When to line with stone', material: 'Grass under 5% slope', depth: 'Stone where needed from 5% to 8%; stone at 8% and steeper', citation: 'Vermont Better Roads Manual (2024)' },
    ],
    failures: [
      ['Bare steep ditch', 'Fast water cuts the ditch deeper and undermines the road.'],
      ['Stone above the shoulder', 'The grader catches it and pulls it into the road.'],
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

/** A page is indexable only when every layer depth is cited. */
export const isIndexable = (d) => Array.isArray(d.layers) && d.layers.length > 0 && d.layers.every((l) => l.depth && l.citation);
