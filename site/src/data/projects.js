// Each row keeps a job item, its translation and any related material records together.
// A material link opens a reference, not a declaration that the product meets the job spec.
export const PROJECTS = [
  {
    slug: 'sand-set-pavers',
    title: 'Sand-set pavers',
    summary: 'Separate the compacted base from the bedding sand when ordering for a patio, walk or residential driveway.',
    es: { title: 'Adoquines sobre arena', summary: 'Pide por separado la base compactada y la arena de asiento para un patio, sendero o entrada residencial.' },
    diagram: '/diagrams/paver-base/',
    items: [
      ['Compacted aggregate base', 'Base compactada de agregado', 'dense-graded-base'],
      ['Bedding sand', 'Arena de asiento', 'paver-bedding-sand', 'concrete-sand'],
      ['Joint sand', 'Arena para juntas', 'paver-joint-sand'],
      ['Pavers and edge restraints', 'Adoquines y bordes de contención'],
    ],
    steps: [
      ['Mark the traffic area and check soil drainage. Weak or wet soils can require a thicker base.', 'Delimita la zona de tránsito y comprueba el drenaje. Los suelos débiles o húmedos pueden requerir una base más gruesa.'],
      ['On well-drained soil, allow at least 4 in of compacted base for walks and patios or 6 in for residential driveways.', 'En suelo bien drenado, deja como mínimo 4 pulg de base compactada para senderos y patios o 6 pulg para entradas residenciales.'],
      ['Level the base first. Screed a uniform 1 in of loose bedding sand before compaction.', 'Nivela la base primero. Extiende con regla una capa uniforme de 1 pulg de arena de asiento antes de compactar.'],
    ],
    source: { name: 'CMHA · PAV-TEC-002 (2022)', url: 'https://www.cmha.org/resource/pav-tec-002/', locator: ['Base thickness, edge restraints and bedding sand', 'Espesor de la base, bordes y arena de asiento'] },
  },
  {
    slug: 'permeable-pavers',
    title: 'Permeable pavers',
    summary: 'Water passes through stone-filled joints into open layers below. Specify each stone size by its job in the pavement.',
    es: { title: 'Adoquines permeables', summary: 'El agua pasa por las juntas de piedra hacia las capas porosas inferiores. Elige el tamaño de la piedra según la función de cada capa.' },
    diagram: '/diagrams/paver-base/#permeable',
    items: [
      ['Pavers and angular joint stone', 'Adoquines y piedra angular para juntas', '8-stone', '89-stone', '9-stone'],
      ['Bedding stone', 'Piedra de asiento', '8-stone'],
      ['Open-graded base', 'Base de granulometría abierta', '57-stone', 'open-graded-permeable-base'],
      ['Reservoir subbase, if specified', 'Subbase de almacenamiento, si se requiere', '2-stone', '3-stone', '4-stone'],
    ],
    steps: [
      ['Match the plan to the traffic load, storage volume and soil drainage. Mark any underdrain outlet.', 'Coteja la carga de tránsito, el volumen de almacenamiento y el drenaje del suelo con el plano. Marca la salida del drenaje si lo hay.'],
      ['A typical vehicle section has 2 in of #8 bedding as placed over 4 in of #57 base. Subbase depth depends on traffic and storage.', 'Una sección vehicular típica lleva 2 pulg de piedra n.º 8 sobre 4 pulg de base n.º 57. El espesor de la subbase depende del tránsito y del almacenamiento.'],
      ['Pedestrian base starts at 6 in. Where the design omits the subbase for a walk or residential driveway, increase the base to carry the load and store water.', 'La base peatonal mide al menos 6 pulg. Si el diseño del sendero o la entrada residencial omite la subbase, aumenta la base para soportar la carga y almacenar agua.'],
    ],
    source: { name: 'CMHA · PAV-TEC-018 (2022)', url: 'https://www.cmha.org/resource/pav-tec-018/', locator: ['Layer definitions following Figure 1', 'Definiciones de las capas después de la figura 1'] },
  },
  {
    slug: 'slab-capillary-break',
    title: 'Capillary break under a slab',
    summary: 'The gaps between stones interrupt water moving up through soil. A vapor barrier above the stone limits moisture entering the slab.',
    es: { title: 'Barrera capilar bajo una losa', summary: 'Los huecos entre las piedras interrumpen el ascenso del agua del suelo. Una barrera de vapor sobre la piedra limita el paso de humedad hacia la losa.' },
    items: [
      ['Option A · ½ in gravel', 'Opción A · Grava de ½ pulg', 'drainage-aggregate'],
      ['Option B · Clean sand and drainage mat', 'Opción B · Arena limpia y manta drenante'],
      ['Vapor barrier and seam seal', 'Barrera de vapor y sellador de juntas'],
    ],
    steps: [
      ['Identify the moisture-control layer on the foundation plan. Check structural support and soil gas venting separately.', 'Ubica la capa de control de humedad en el plano de cimentación. Comprueba por separado el soporte estructural y la ventilación de gases del suelo.'],
      ['Choose one detail from the guide. Place 4 in of ½ in gravel, or 4 in of clean sand topped with geotextile drainage matting.', 'Elige una opción de la guía. Coloca 4 pulg de grava de ½ pulg, o 4 pulg de arena limpia con una manta geotextil drenante encima.'],
      ['Check the vapor barrier above that layer. For polyethylene, the guide calls for at least 6 mil thickness, 6–12 in overlaps and sealed seams and penetrations.', 'Revisa la barrera de vapor sobre esa capa. Para polietileno, la guía indica un espesor mínimo de 0,006 pulg, solapes de 6–12 pulg y sellado de juntas y pasos de tuberías.'],
    ],
    source: { name: 'DOE · Building America Solution Center (2016)', url: 'https://basc.pnnl.gov/resource-guides/capillary-break-beneath-slab-polyethylene-sheeting-or-rigid-insulation-over', locator: ['Capillary Break Beneath Slab, Figure 3 and installation steps 1–4', 'Barrera capilar bajo la losa, figura 3 y pasos 1–4'] },
  },
  {
    slug: 'tree-mulch-ring',
    title: 'Mulch around a newly planted tree',
    summary: 'Spread mulch over the root ball and out to the edge of the canopy. Leave the trunk flare visible.',
    es: { title: 'Acolchado para un árbol recién plantado', summary: 'Cubre el cepellón con acolchado hasta el borde de la copa. Deja visible el ensanchamiento de la base del tronco.' },
    items: [
      ['Wood chips', 'Astillas de madera', 'wood-chips'],
      ['Bark or shredded bark', 'Corteza o corteza triturada', 'bark-mulch'],
      ['Pine needles', 'Acículas de pino', 'pine-straw'],
    ],
    steps: [
      ['Choose one mulch from the list. Measure the area from the root ball to at least the canopy drip line.', 'Elige un solo acolchado de la lista. Mide el área desde el cepellón hasta al menos el borde de la copa.'],
      ['Spread a uniform layer 2–3 in deep. Check the total depth before adding more.', 'Extiende una capa uniforme de 2–3 pulg. Mide la profundidad total antes de añadir más.'],
      ['Pull mulch a few inches back from the trunk so air reaches the flare where the roots begin.', 'Retira el acolchado unas pulgadas del tronco para que circule el aire donde nacen las raíces.'],
    ],
    source: { name: 'University of New Hampshire Extension', url: 'https://extension.unh.edu/resource/planting-and-mulching-trees-and-shrubs-fact-sheet', locator: ['Planting and Mulching Trees and Shrubs, online fact sheet, Mulching and Diagram 1', 'Plantación y acolchado de árboles y arbustos, ficha web, acolchado y diagrama 1'] },
  },
  {
    slug: 'oklahoma-bioretention',
    title: 'Bioretention soil in Oklahoma',
    summary: 'The Oklahoma State guide uses the site infiltration rate to choose between native soil and a filter mix with an underdrain.',
    es: { title: 'Suelo para biorretención en Oklahoma', summary: 'La guía de Oklahoma State usa la tasa de infiltración del terreno para elegir entre suelo natural y una mezcla filtrante con drenaje inferior.' },
    items: [
      ['Native soil or engineered filter mix', 'Suelo natural o mezcla filtrante diseñada'],
      ['Underdrain for engineered media', 'Drenaje inferior para mezcla diseñada'],
    ],
    steps: [
      ['Record the infiltration rate from Step 3 in inches per hour. The soil texture class alone cannot determine the design.', 'Anota la tasa de infiltración del paso 3 en pulgadas por hora. La textura del suelo por sí sola no determina el diseño.'],
      ['At 0.25 in/hr or more the guide uses native soil. Below that rate it calls for engineered media and an underdrain.', 'Con 0,25 pulg/h o más, la guía indica suelo natural. Por debajo de ese valor, indica una mezcla filtrante diseñada y un drenaje inferior.'],
      ['For engineered media, check the blend against the guide’s ranges of 85–88% washed sand, 8–12% fines and 3–5% organic matter. Use the design for depth and outlet details.', 'Para la mezcla diseñada, compara las proporciones con los rangos de la guía de 85–88 % de arena lavada, 8–12 % de finos y 3–5 % de materia orgánica. Consulta el plano para la profundidad y la salida.'],
    ],
    source: { name: 'Oklahoma State University Extension · BAE-1536 (2017)', url: 'https://extension.okstate.edu/fact-sheets/print-publications/bae/bioretention-cell-design-guidance-for-oklahoma-bae-1536.pdf#page=5', locator: ['Bioretention Cell Design Guidance for Oklahoma, p. 5, Step 5', 'Guía de diseño de celdas de biorretención de Oklahoma, pág. 5, paso 5'] },
  },
].map((p) => ({ ...p, materialIds: [...new Set(p.items.flatMap((row) => row.slice(2)))] }));
