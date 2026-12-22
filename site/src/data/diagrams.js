// Diagram pages (/diagrams/<slug>/). The picture comes from gallery/ (built by
// packages/diagrams). A page is built only when its picture exists.
//
// Cite the guide for each dimension or design condition. Until every layer has a
// source, the page stays out of search and the sitemap. See gallery/SOURCES.md
// for the original drawing references. A table can cite a newer edition.
const LSU_DRAIN = 'https://www.lsuagcenter.com/articles/page1684941508413';
const UGA_DRAIN = 'https://urbanstorm.org/stop-2-french-drain/';
const SD_ROADS = 'https://www.epa.gov/sites/default/files/2015-10/documents/2003_07_24_nps_gravelroads_gravelroads.pdf';
const CMHA_WALLS = 'https://www.cmha.org/?create-tek-pdf=1&filename=SRW-MAN-002-24&post_id=520983';

export const DIAGRAMS = [
  {
    slug: 'french-drain',
    group: 'Cross sections',
    title: 'French drain diagram: layers and materials',
    short: 'French drain',
    answer: 'A French drain collects water in gravel around a perforated pipe. The trench and pipe slope toward an outlet.',
    drawingNote: 'The drawing uses #57 as an example. LSU describes washed gravel about 1 inch across. Georgia’s demonstration uses No. 2 stone around the pipe. Check the fill specified for your drain.',
    layerNote: 'Locate buried utilities and choose a permitted discharge point before digging. Compare LSU’s landscape detail with the University of Georgia installation in Griffin.',
    pictures: ['french-drain'],
    layers: [
      { layer: 'Trench', material: 'Native soil', depth: '12–18 in wide and 18–24 in deep', citation: 'LSU AgCenter 3879, Installing a French Drain', guide: LSU_DRAIN },
      { layer: 'Liner', material: 'Nonwoven geotextile', href: '/materials/geotextile-nonwoven/', depth: 'Lines the trench and wraps the pipe in the Georgia example', citation: 'UGA, Stop 2, Trench Construction', guide: UGA_DRAIN },
      { layer: 'Pipe and bedding', material: 'Perforated drain pipe in No. 2 stone', depth: '4 in diameter with holes underneath, set 3 in above the trench bottom', citation: 'UGA, Stop 2, Trench Construction', guide: UGA_DRAIN },
      { layer: 'Pipe slope', material: 'Pipe and trench bottom', depth: 'At least 1% toward the outlet, about ⅛ in per foot', citation: 'UGA, Stop 2, Slope and Grading', guide: UGA_DRAIN },
      { layer: 'Fill in the LSU detail', material: 'Washed gravel', href: '/materials/drainage-aggregate/', depth: 'Typically 1 in stone. Gravel can reach the surface or take a thin topsoil and grass cover.', citation: 'LSU AgCenter 3879, Installing a French Drain', guide: LSU_DRAIN },
      { layer: 'Fill in the Georgia detail', material: 'No. 2 stone and No. 4 river gravel', depth: 'No. 2 around the pipe, with No. 4 river gravel in the top 3 in of the 18 in deep trench', citation: 'UGA, Stop 2, Trench Construction', guide: UGA_DRAIN },
    ],
    failures: [
      ['No fabric', 'Fine soil washes into the stone and the drain clogs.'],
      ['No slope', 'Water sits in the pipe instead of leaving it.'],
    ],
  },
  {
    slug: 'gravel-driveway',
    group: 'Cross sections',
    title: 'Gravel driveway cross section',
    short: 'Gravel driveway',
    answer: 'A gravel driveway uses a stable base and a crowned surface that sheds rain to both sides. Soil strength affects the total gravel depth.',
    drawingNote: 'The drawing borrows total gravel depths from a rural road guide. The #57 top layer is the illustrator’s choice. The guide describes a wearing surface with sand and binding fines, which clean #57 lacks.',
    layerNote: 'The South Dakota LTAP manual (2000) gives these suggested minimums for new or reconstructed rural roads carrying 0–5 heavy trucks per day. They cover the whole gravel section. The table gives no top-off depth for an existing driveway.',
    pictures: ['driveway-cross-section', 'driveway-stone-scale'],
    layers: [
      { layer: 'Subgrade support', material: 'Native soil', depth: 'California bearing ratio (CBR) determines the category. Low is 3% or less, medium is above 3% through 10%, high is above 10%.', citation: 'SD LTAP, Appendix A, Table 6 notes', guide: SD_ROADS + '#page=87' },
      { layer: 'Entire gravel section', material: 'Base and surfacing together', depth: 'Minimums by support category are 6½ in for low, 5½ in for medium and 4½ in for high.', citation: 'SD LTAP, Appendix A, Table 6', guide: SD_ROADS + '#page=87' },
      { layer: 'Separation on weak soil', material: 'Woven or nonwoven geotextile', depth: 'One option over the weak subgrade to keep wet fine soil out of the new fill', citation: 'SD LTAP, Soft and Weak Subgrade, p. 30', guide: SD_ROADS + '#page=42' },
      { layer: 'Base course', material: 'Graded road base', href: '/materials/dense-graded-base/', depth: 'The South Dakota example allows coarser stone in the base. Table 6 gives no separate base depth.', citation: 'SD LTAP, Table 1, p. 42 and Appendix A, Table 6', guide: SD_ROADS + '#page=54' },
      { layer: 'Wearing surface', material: 'Surface gravel', href: '/materials/surface-aggregate/', depth: 'A blend of stone, sand and fines that bind the surface. Table 6 gives no separate surface depth.', citation: 'SD LTAP, Surface Gravel, p. 42 and Appendix A, Table 6', guide: SD_ROADS + '#page=54' },
      { layer: 'Crown', material: 'Shaped gravel surface', depth: 'The manual recommends at least ½ in of fall per foot from the center toward each edge, about 4%.', citation: 'SD LTAP, Crown, p. 10', guide: SD_ROADS + '#page=22' },
    ],
    failures: [
      ['No crown', 'Water stands on the surface and softens the base.'],
      ['Base skipped', 'Surface stone pushes into soft soil and ruts.'],
    ],
  },
  {
    slug: 'paver-base',
    group: 'Cross sections',
    title: 'Sand-set and permeable paver base layers',
    short: 'Paver base',
    answer: 'Sand-set pavers rest on bedding sand and a compacted base. Permeable pavers use open stone layers to admit and store water.',
    pictures: ['paver-base'],
    guide: 'https://www.cmha.org/resource/pav-tec-002/',
    layers: [
      { layer: 'Pavers with edge restraints', material: 'Concrete pavers', depth: '60 mm for pedestrian and light driveway use', citation: 'CMHA PAV-TEC-002, introduction' },
      { layer: 'Bedding', material: 'Concrete sand', href: '/materials/concrete-sand/', depth: '1 in before compaction', citation: 'CMHA PAV-TEC-002, bedding sand' },
      { layer: 'Compacted base', material: 'Road base', href: '/materials/dense-graded-base/', depth: 'On well-drained soils, at least 4 in for walks and patios or 6 in for residential driveways', citation: 'CMHA PAV-TEC-002, base thickness' },
      { layer: 'Separation where specified', material: 'Geotextile fabric', depth: 'Optional, selected for site conditions', citation: 'CMHA PAV-TEC-002, geotextiles' },
      { layer: 'Prepared subgrade', material: 'Native soil', depth: 'Compaction and excavation depend on soil, moisture and traffic', citation: 'CMHA PAV-TEC-002, soil subgrade' },
    ],
    failures: [
      ['Thin base', 'Pavers settle and rock under load.'],
      ['Sand as base', 'Sand shifts and washes out; the surface dips.'],
    ],
  },
  {
    slug: 'retaining-wall',
    group: 'Cross sections',
    title: 'Retaining wall drainage and backfill',
    short: 'Retaining wall',
    answer: 'A reinforced segmental retaining wall has a leveling pad under the blocks and a gravel column behind them. A drain pipe carries collected water to an outlet.',
    drawingNote: 'This cutaway shows the drainage detail only. It omits soil reinforcement. The CMHA guide covers engineered reinforced walls and excludes DIY residential walls.',
    layerNote: 'The drawing follows NCMA TR308. CMHA’s 2024 guide gives two minimum widths for gravel fill. A block 10 inches deep needs 14 inches of gravel behind it to reach 24 inches from the face. Use the wall engineer’s plans for site dimensions and reinforcement.',
    guide: CMHA_WALLS,
    pictures: ['retaining-wall'],
    layers: [
      { layer: 'Leveling pad', material: 'Densely compacted gravel in this detail', depth: 'At least 6 in thick. Extend at least 6 in past both the front and back of the block, with extra width for the drain as needed.', citation: 'CMHA 2024, §5.2' },
      { layer: 'Buried wall base', material: 'Segmental wall blocks', depth: 'At least 6 in of embedment to the top of the pad. Wall height, toe slope, loading and erosion can require more.', citation: 'CMHA 2024, §1.3.1 and Fig. 1.3-1' },
      { layer: 'Gravel column', material: 'Clean, compactable, free-draining gravel', href: '/materials/drainage-aggregate/', depth: 'At least 12 in behind the block and at least 24 in from its front face, including the block. Tall walls have additional criteria.', citation: 'CMHA 2024, §3.5 and Table 1.3-2' },
      { layer: 'Filter at soil interface', material: 'Geotextile fabric', depth: 'With #57 and fine soil, the engineer evaluates where a filter is needed to keep fines out of the gravel.', citation: 'CMHA 2024, §3.5' },
      { layer: 'Drain at base of fill', material: 'Perforated drain pipe', depth: 'Recommended minimum diameter of 4 in. Outlet elevation and site conditions govern placement.', citation: 'CMHA 2024, §5.3 and Fig. 4.1.2-1' },
      { layer: 'Soil behind the drainage detail', material: 'Reinforced soil and retained ground', depth: 'The design sets reinforcement length and spacing for the wall height, soil and loads.', citation: 'CMHA 2024, Fig. 1 and Table 1.3-2' },
    ],
    failures: [
      ['Blocked drainage', 'Water trapped behind the wall adds pressure. Check the discharge path as well as the pipe.'],
      ['Uneven pad', 'An uneven first course carries the level error into the courses above it.'],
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
    title: 'Septic trench gravel and pipe diagram',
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
    title: 'Construction entrance stone size and depth',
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
    title: 'Livestock pad stone and fabric layers',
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
    title: 'Stone-lined ditch diagram and stone size',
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
    title: 'Gravel loads by truck type',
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
