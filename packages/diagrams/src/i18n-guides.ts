/**
 * Labels for the cross-sections drawn from one public guide each (diagrams/guide-sections.ts).
 * Every number in these strings is in the matching block of specs.ts and in gallery/SOURCES.md.
 * Callout lines are kept to 21 characters so they fit the label rail at the drawn size.
 */

import type { Locale } from './locale';

export const GUIDE_SECTION_IDS = [
  'dry-well',
  'septic-trench',
  'driveway-culvert',
  'construction-entrance',
  'livestock-pad',
  'stone-lined-ditch',
] as const;

export type GuideSectionId = (typeof GUIDE_SECTION_IDS)[number];

export interface GuideSectionLabels {
  readonly figureTitle: string;
  readonly figureAriaLabel: string;
  readonly caption: string;
  readonly eyebrow: string;
  readonly heading: string;
  readonly footerNote: string;
  /** Wide pill under the drawing. */
  readonly pill: string;
  /** Callout lines, keyed by the part they point at. A `Sub` key is the second line. */
  readonly callouts: Readonly<Record<string, string>>;
}

export type GuideSectionDictionary = Readonly<Record<GuideSectionId, GuideSectionLabels>>;

const EN: GuideSectionDictionary = {
  'dry-well': {
    figureTitle: 'Dry well for a roof downspout',
    figureAriaLabel: 'Cross-section of a buried dry well: a pipe from a downspout empties into a pit about 3 feet deep filled with washed stone, lined with fabric on the sides and top, under 6 inches of planting soil.',
    caption: 'Not to scale. From New Hampshire DES, Soak Up the Rain, Dry Well guide: a typical well is 3 ft × 3 ft × 3 ft, filled with washed stone 1/2" to 1 1/2", lined on the sides with non-woven fabric, with a fabric flap and 6" of planting soil on top. Build one only where a test hole drains at least 1/2" an hour, away from basements and septic fields.',
    eyebrow: 'Buried dry well',
    heading: 'Roof water soaks in through washed stone',
    footerNote: 'Test the soil first: a hole that still holds water after 24 hours is the wrong spot.',
    pill: 'Typical: 3 ft deep, 3 ft × 3 ft',
    callouts: {
      inlet: 'Pipe from downspout',
      soil: '6" planting soil',
      fabric: 'Fabric: sides and top',
      stone: 'Washed stone',
      stoneSub: '1/2" to 1 1/2"',
      soak: 'Water soaks into soil',
    },
  },
  'septic-trench': {
    figureTitle: 'Septic absorption trench with gravel',
    figureAriaLabel: 'Cross-section of a gravel septic absorption trench: a 4 inch perforated pipe in washed gravel with at least 6 inches of gravel under it, a fabric barrier over the gravel, at least 6 inches of soil on top, and 36 inches from the trench bottom to groundwater or rock.',
    caption: 'Not to scale. From Iowa Administrative Code 567—69.9: trench 24" to 36" wide and no deeper than 36" (18" to 24" recommended); at least 6" of washed gravel, 3/4" to 2 1/2", under a pipe at least 4" across, and enough to cover it; a barrier such as drainage fabric over the gravel; at least 6" of soil on top; at least 36" from the trench bottom to groundwater or rock. Other states set other numbers.',
    eyebrow: 'Gravel trench, one state rule',
    heading: 'Washed gravel spreads the water into the soil',
    footerNote: 'A septic system needs a permit and a soil test. The county health office decides the design.',
    pill: 'Trench 24" to 36" wide',
    callouts: {
      soil: '≥ 6" soil on top',
      barrier: 'Fabric over gravel',
      pipe: 'Perforated pipe ≥ 4"',
      gravel: 'Washed gravel',
      gravelSub: '3/4" to 2 1/2"',
      under: '≥ 6" gravel below',
      separation: '≥ 36" to water, rock',
    },
  },
  'driveway-culvert': {
    figureTitle: 'Driveway culvert bedding and cover',
    figureAriaLabel: 'Cross-section of a culvert pipe under a driveway: a pipe at least 12 inches across on at least 6 inches of stone bedding, with at least 12 inches of stone cover, using #57 crushed limestone or Item 304 stone.',
    caption: 'Not to scale. From the Stark County Engineer (Ohio) driveway and culvert permit specifications, revised January 8, 2026: pipe at least 12" across and 30 ft long, on at least 6" of #57 crushed limestone or Item 304 limestone, with at least 12" of the same stone over it. Concrete or metal pipe may have 6" of cover when the engineer allows it. Each county and road owner sets its own rules.',
    eyebrow: 'Pipe under a driveway',
    heading: 'Stone under the pipe and stone over it',
    footerNote: 'Get the permit first. Set the pipe on the ditch flow line, not above or below it.',
    pill: 'Pipe at least 30 ft long',
    callouts: {
      surface: 'Driveway surface',
      cover: '≥ 12" stone cover',
      pipe: 'Pipe ≥ 12" across',
      stone: '#57 or Item 304 stone',
      bedding: '≥ 6" stone bedding',
    },
  },
  'construction-entrance': {
    figureTitle: 'Stone construction entrance',
    figureAriaLabel: 'Side view of a stone construction entrance: coarse stone 1 1/2 to 2 1/2 inches, at least 6 inches thick, over geotextile fabric on the subgrade, leading to a paved road.',
    caption: 'Not to scale. From Ohio EPA, Rainwater and Land Development, Chapter 5.2 (May 2025): ODOT No. 2 stone, 1 1/2" to 2 1/2", at least 6" thick (10" for heavy use), over geotextile on the whole subgrade; at least 70 ft long (30 ft on a home lot under 1 acre) and 12 ft wide. Keep the stone above the ground beside it and leave it rough.',
    eyebrow: 'Where trucks leave the site',
    heading: 'Coarse stone knocks mud off the tires',
    footerNote: 'Do not roll the stone smooth. Top it up when mud fills the gaps.',
    pill: '≥ 70 ft long, ≥ 12 ft wide',
    callouts: {
      road: 'Road',
      thick: '≥ 6" thick',
      thickSub: '10" for heavy use',
      stone: 'Stone 1 1/2"–2 1/2"',
      stoneSub: 'ODOT No. 2 size',
      fabric: 'Fabric under stone',
      subgrade: 'Topsoil removed',
    },
  },
  'livestock-pad': {
    figureTitle: 'Livestock heavy-use pad: fabric and stone',
    figureAriaLabel: 'Cross-section of a livestock heavy-use pad: non-woven geotextile on firm soil, 6 to 8 inches of coarse crushed stone, and at least 2 inches of fine crushed stone on top, crowned to shed water.',
    caption: 'Not to scale. From Penn State Extension, Heavy Use Area Pads for Cattle: non-woven geotextile on firm soil, 6" to 8" of coarse crushed stone (8" where equipment drives), at least 2" of fine crushed stone on top, crowned, with the pad higher than the ground around it and 12 ft past the feeder. University of Kentucky AEN-79 gives 4" to 6" of No. 4 stone under 2" to 3" of fine cover.',
    eyebrow: 'Feeding and gateway pad',
    heading: 'Fabric keeps the stone out of the mud',
    footerNote: 'Take off sod and mud down to firm ground, but only a few inches, so the pad sits high.',
    pill: 'Pad reaches 12 ft past the feeder',
    callouts: {
      crown: 'Crowned to shed water',
      fine: '≥ 2" fine stone',
      fineSub: 'lime screenings',
      coarse: '6"–8" coarse stone',
      coarseSub: 'crushed, such as #57',
      fabric: 'Non-woven geotextile',
      soil: 'Firm soil, no sod',
    },
  },
  'stone-lined-ditch': {
    figureTitle: 'Stone-lined roadside ditch',
    figureAriaLabel: 'Cross-section of a road shoulder and a ditch lined with stone fill, with the stone in the ditch bottom at least 2 feet below the road shoulder.',
    caption: 'Not to scale. From the Vermont Better Roads Manual (2024): grass lining for ditch slopes under 5%, stone where needed from 5% to 8%, and stone at 8% and steeper. The manual recommends 12" minus stone fill (pieces 1" to 12", at least half of it 4" or larger), set below the shoulder, with the ditch bottom at least 2 ft below the shoulder.',
    eyebrow: 'Steep roadside ditch',
    heading: 'Stone keeps a steep ditch from washing out',
    footerNote: 'Keep the stone below the shoulder so the grader does not pull it out.',
    pill: 'Ditch slope 8% or more: stone',
    callouts: {
      road: 'Road surface',
      depth: '≥ 2 ft below shoulder',
      stone: 'Stone fill, 12" minus',
      stoneSub: 'pieces 1" to 12"',
      soil: 'Native soil',
    },
  },
};

const ES: GuideSectionDictionary = {
  'dry-well': {
    figureTitle: 'Pozo seco para un bajante de techo',
    figureAriaLabel: 'Corte de un pozo seco enterrado: un tubo desde el bajante descarga en un hoyo de unos 3 pies de hondo lleno de piedra lavada, con tela en los lados y arriba, bajo 6 pulgadas de tierra para plantas.',
    caption: 'Escala ilustrativa. Según New Hampshire DES, Soak Up the Rain, guía Dry Well: un pozo típico mide 3 pies × 3 pies × 3 pies, lleno de piedra lavada de 1/2" a 1 1/2", con tela no tejida en los lados, una solapa de tela y 6" de tierra para plantas arriba. Hágalo solo donde un hoyo de prueba drene al menos 1/2" por hora, lejos de sótanos y campos sépticos.',
    eyebrow: 'Pozo seco enterrado',
    heading: 'El agua del techo se filtra por la piedra lavada',
    footerNote: 'Pruebe el suelo primero: si el hoyo aún tiene agua a las 24 horas, busque otro lugar.',
    pill: 'Típico: 3 pies hondo, 3 × 3 pies',
    callouts: {
      inlet: 'Tubo del bajante',
      soil: '6" tierra de plantas',
      fabric: 'Tela: lados y arriba',
      stone: 'Piedra lavada',
      stoneSub: '1/2" a 1 1/2"',
      soak: 'El agua se filtra',
    },
  },
  'septic-trench': {
    figureTitle: 'Zanja de absorción séptica con grava',
    figureAriaLabel: 'Corte de una zanja de absorción séptica con grava: tubo perforado de 4 pulgadas en grava lavada con al menos 6 pulgadas de grava debajo, una tela sobre la grava, al menos 6 pulgadas de tierra arriba y 36 pulgadas del fondo al agua subterránea o la roca.',
    caption: 'Escala ilustrativa. Según el Código Administrativo de Iowa 567—69.9: zanja de 24" a 36" de ancho y no más de 36" de hondo (se recomienda 18" a 24"); al menos 6" de grava lavada, de 3/4" a 2 1/2", bajo un tubo de al menos 4", y suficiente para cubrirlo; una barrera como tela de drenaje sobre la grava; al menos 6" de tierra arriba; al menos 36" del fondo al agua subterránea o la roca. Otros estados fijan otros números.',
    eyebrow: 'Zanja con grava, regla de un estado',
    heading: 'La grava lavada reparte el agua en el suelo',
    footerNote: 'Un sistema séptico requiere permiso y prueba de suelo. La oficina de salud del condado decide el diseño.',
    pill: 'Zanja de 24" a 36" de ancho',
    callouts: {
      soil: '≥ 6" tierra arriba',
      barrier: 'Tela sobre la grava',
      pipe: 'Tubo perforado ≥ 4"',
      gravel: 'Grava lavada',
      gravelSub: '3/4" a 2 1/2"',
      under: '≥ 6" grava debajo',
      separation: '≥ 36" a agua o roca',
    },
  },
  'driveway-culvert': {
    figureTitle: 'Alcantarilla de entrada: cama y cobertura',
    figureAriaLabel: 'Corte de un tubo de alcantarilla bajo una entrada: tubo de al menos 12 pulgadas sobre al menos 6 pulgadas de cama de piedra, con al menos 12 pulgadas de piedra encima, con caliza triturada #57 o piedra Item 304.',
    caption: 'Escala ilustrativa. Según las especificaciones de permiso de entradas y alcantarillas del Ingeniero del Condado de Stark (Ohio), revisadas el 8 de enero de 2026: tubo de al menos 12" de diámetro y 30 pies de largo, sobre al menos 6" de caliza triturada #57 o caliza Item 304, con al menos 12" de la misma piedra encima. El tubo de concreto o metal puede llevar 6" de cobertura si el ingeniero lo permite. Cada condado y dueño de la vía fija sus reglas.',
    eyebrow: 'Tubo bajo una entrada',
    heading: 'Piedra debajo del tubo y piedra encima',
    footerNote: 'Saque el permiso primero. Ponga el tubo al nivel del fondo de la cuneta, ni más alto ni más bajo.',
    pill: 'Tubo de al menos 30 pies',
    callouts: {
      surface: 'Superficie de entrada',
      cover: '≥ 12" piedra encima',
      pipe: 'Tubo ≥ 12" diámetro',
      stone: 'Piedra #57 o Item 304',
      bedding: '≥ 6" cama de piedra',
    },
  },
  'construction-entrance': {
    figureTitle: 'Entrada de obra de piedra',
    figureAriaLabel: 'Vista lateral de una entrada de obra de piedra: piedra gruesa de 1 1/2 a 2 1/2 pulgadas, de al menos 6 pulgadas de espesor, sobre tela geotextil en la subrasante, que llega a una calle pavimentada.',
    caption: 'Escala ilustrativa. Según Ohio EPA, Rainwater and Land Development, Capítulo 5.2 (mayo de 2025): piedra ODOT No. 2, de 1 1/2" a 2 1/2", de al menos 6" de espesor (10" para uso pesado), sobre geotextil en toda la subrasante; al menos 70 pies de largo (30 pies en un lote de vivienda de menos de 1 acre) y 12 pies de ancho. Mantenga la piedra más alta que el terreno de al lado y déjela áspera.',
    eyebrow: 'Por donde salen los camiones',
    heading: 'La piedra gruesa quita el lodo de las llantas',
    footerNote: 'No alise la piedra con rodillo. Agregue más cuando el lodo llene los huecos.',
    pill: '≥ 70 pies largo, ≥ 12 ancho',
    callouts: {
      road: 'Calle',
      thick: '≥ 6" de espesor',
      thickSub: '10" en uso pesado',
      stone: 'Piedra 1 1/2"–2 1/2"',
      stoneSub: 'tamaño ODOT No. 2',
      fabric: 'Tela bajo la piedra',
      subgrade: 'Sin capa vegetal',
    },
  },
  'livestock-pad': {
    figureTitle: 'Base de uso intenso para ganado: tela y piedra',
    figureAriaLabel: 'Corte de una base de uso intenso para ganado: geotextil no tejido sobre suelo firme, 6 a 8 pulgadas de piedra triturada gruesa y al menos 2 pulgadas de piedra triturada fina arriba, con corona para que escurra el agua.',
    caption: 'Escala ilustrativa. Según Penn State Extension, Heavy Use Area Pads for Cattle: geotextil no tejido sobre suelo firme, 6" a 8" de piedra triturada gruesa (8" donde pasa maquinaria), al menos 2" de piedra triturada fina arriba, con corona, con la base más alta que el terreno y 12 pies más allá del comedero. University of Kentucky AEN-79 indica 4" a 6" de piedra No. 4 bajo 2" a 3" de capa fina.',
    eyebrow: 'Base para comedero y portón',
    heading: 'La tela mantiene la piedra fuera del lodo',
    footerNote: 'Quite el césped y el lodo hasta suelo firme, pero solo unas pulgadas, para que la base quede alta.',
    pill: 'Base: 12 pies más que el comedero',
    callouts: {
      crown: 'Corona: el agua sale',
      fine: '≥ 2" piedra fina',
      fineSub: 'cal cernida',
      coarse: '6"–8" piedra gruesa',
      coarseSub: 'triturada, como #57',
      fabric: 'Geotextil no tejido',
      soil: 'Suelo firme sin pasto',
    },
  },
  'stone-lined-ditch': {
    figureTitle: 'Cuneta revestida de piedra',
    figureAriaLabel: 'Corte del hombro de un camino y una cuneta revestida de piedra, con la piedra del fondo al menos 2 pies por debajo del hombro.',
    caption: 'Escala ilustrativa. Según el Vermont Better Roads Manual (2024): pasto en cunetas con pendiente menor de 5%, piedra donde haga falta entre 5% y 8%, y piedra desde 8%. El manual recomienda piedra de 12" o menos (piezas de 1" a 12", al menos la mitad de 4" o más), por debajo del hombro, con el fondo de la cuneta al menos 2 pies por debajo del hombro.',
    eyebrow: 'Cuneta con pendiente fuerte',
    heading: 'La piedra evita que la cuneta se erosione',
    footerNote: 'Deje la piedra por debajo del hombro para que la niveladora no la saque.',
    pill: 'Pendiente de 8% o más: piedra',
    callouts: {
      road: 'Superficie del camino',
      depth: '≥ 2 pies bajo hombro',
      stone: 'Piedra de 12" o menos',
      stoneSub: 'piezas de 1" a 12"',
      soil: 'Suelo natural',
    },
  },
};

export const GUIDE_SECTION_LABELS: Readonly<Record<Locale, GuideSectionDictionary>> = { en: EN, es: ES };
