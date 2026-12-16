/**
 * Single EN/ES label dictionary for every OpenAggregate SVG diagram.
 * Geometry never duplicates across locales; only strings swap from this dictionary.
 * Copy follows docs/VOICE.md: plainspoken, direct, homeowner words first, sentence case.
 */

import type { Locale } from './locale';
import { GUIDE_SECTION_LABELS, type GuideSectionDictionary } from './i18n-guides';
import type { CatalogScaleMaterialId } from './specs';

export interface DrivewayCrossSectionLabels {
  readonly figureTitle: string;
  readonly figureAriaLabel: string;
  readonly caption: string;
  readonly existingPanel: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly ariaLabel: string;
    readonly depthBadge: string;
    readonly depthSub: string;
    readonly topLayer: string;
    readonly existingBase: string;
    readonly subgrade: string;
    readonly footerNote: string;
  };
  readonly newPanel: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly ariaLabel: string;
    readonly depthBadge: string;
    readonly depthSub: string;
    readonly crownCallout: string;
    readonly topLayer: string;
    readonly roadBase: string;
    readonly fabricCallout: string;
    readonly subgrade: string;
    readonly footerNote: string;
  };
}

export interface StoneScaleCardLabels {
  readonly title: string;
  readonly badge: string;
  readonly detail: string;
  readonly ariaLabel: string;
}

export interface DrivewayStoneScaleLabels {
  readonly figureTitle: string;
  readonly figureAriaLabel: string;
  readonly captionVector: string;
  readonly captionPhoto: string;
  readonly quarterLabel: string;
  readonly inchBarLabel: string;
  readonly cards: {
    readonly stone57: StoneScaleCardLabels;
    readonly roadBase: StoneScaleCardLabels;
    readonly peaGravel: StoneScaleCardLabels;
  };
}

export interface MaterialCardSpecCopy {
  readonly title: string;
  readonly defaultBadge: string;
  readonly detail: string;
  readonly ariaSummary: string;
}

export interface StoneSizeLadderLabels {
  readonly figureTitle: string;
  readonly figureAriaLabel: string;
  readonly compareTitlePrefix: string;
  readonly captionVector: string;
  readonly captionPhoto: string;
  readonly badges: {
    readonly '4': string;
    readonly '57': string;
    readonly '67': string;
    readonly '8': string;
  };
}

export interface FrenchDrainLabels {
  readonly figureTitle: string;
  readonly figureAriaLabel: string;
  readonly caption: string;
  readonly trenchPanel: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly ariaLabel: string;
    readonly topsoilCap: string;
    readonly fabricWrap: string;
    readonly stoneFill: string;
    readonly pipeCallout: string;
    readonly bedDepth: string;
    readonly bedSub: string;
    readonly sideWidth: string;
    readonly footerNote: string;
  };
  readonly slopePanel: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly ariaLabel: string;
    readonly houseLabel: string;
    readonly slopeBadge: string;
    readonly slopeSub: string;
    readonly waterIn: string;
    readonly pipeOut: string;
    readonly footerNote: string;
  };
}

export interface PaverBaseLabels {
  readonly figureTitle: string;
  readonly figureAriaLabel: string;
  readonly caption: string;
  readonly patioPanel: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly ariaLabel: string;
    readonly depthBadge: string;
    readonly depthSub: string;
    readonly pavers: string;
    readonly beddingSand: string;
    readonly crushedBase: string;
    readonly subgrade: string;
    readonly footerNote: string;
  };
  readonly drivewayPanel: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly ariaLabel: string;
    readonly depthBadge: string;
    readonly depthSub: string;
    readonly pavers: string;
    readonly beddingSand: string;
    readonly heavyBase: string;
    readonly fabric: string;
    readonly subgrade: string;
    readonly footerNote: string;
  };
}

export interface RetainingWallLabels {
  readonly figureTitle: string;
  readonly figureAriaLabel: string;
  readonly caption: string;
  readonly panelEyebrow: string;
  readonly panelHeading: string;
  readonly panelAriaLabel: string;
  readonly blocksLabel: string;
  readonly buriedCallout: string;
  readonly backfillLabel: string;
  readonly fabricLabel: string;
  readonly weepPipeLabel: string;
  readonly baseBadge: string;
  readonly baseSub: string;
  readonly rearExtendLabel: string;
  readonly retainedSoilLabel: string;
  readonly footerNote: string;
}

export interface TruckAccessLabels {
  readonly figureTitle: string;
  readonly figureAriaLabel: string;
  readonly caption: string;
  readonly clearancePanel: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly ariaLabel: string;
    readonly wiresLabel: string;
    readonly branchesLabel: string;
    readonly gateLabel: string;
    readonly firmGroundLabel: string;
    readonly bedUpCallout: string;
    readonly footerNote: string;
  };
  readonly dropPanel: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly ariaLabel: string;
    readonly goodBadge: string;
    readonly goodSpot: string;
    readonly cautionBadge: string;
    readonly curbSpot: string;
    readonly twoPilesNote: string;
    readonly footerNote: string;
  };
}

export interface VolumeScaleLabels {
  readonly figureTitle: string;
  readonly figureAriaLabel: string;
  readonly caption: string;
  readonly yardPanel: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly ariaLabel: string;
    readonly badge: string;
    readonly weightCallout: string;
    readonly pickupNote: string;
    readonly footerNote: string;
  };
  readonly fiveTonPanel: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly ariaLabel: string;
    readonly badge: string;
    readonly yardsCallout: string;
    readonly pileNote: string;
    readonly footerNote: string;
  };
}

export interface PrimitiveCatalogLabels {
  readonly quarterShort: string;
  readonly oneInchShort: string;
  readonly crownSlopeShort: string;
  readonly drainPipeLabel: string;
  readonly truckHeightClearance: string;
  readonly truckWidthClearance: string;
  readonly houseGradeLine: string;
}

export interface DiagramLabelDictionary {
  readonly drivewayCrossSection: DrivewayCrossSectionLabels;
  readonly drivewayStoneScale: DrivewayStoneScaleLabels;
  readonly materialCards: Readonly<Record<CatalogScaleMaterialId, MaterialCardSpecCopy>>;
  readonly stoneSizeLadder: StoneSizeLadderLabels;
  readonly frenchDrain: FrenchDrainLabels;
  readonly paverBase: PaverBaseLabels;
  readonly retainingWall: RetainingWallLabels;
  readonly truckAccess: TruckAccessLabels;
  readonly volumeScale: VolumeScaleLabels;
  readonly primitives: PrimitiveCatalogLabels;
  readonly guideSections: GuideSectionDictionary;
}

const EN_LABELS: DiagramLabelDictionary = {
  drivewayCrossSection: {
    figureTitle: 'Driveway gravel build: top-off vs. new driveway',
    figureAriaLabel: 'Two isometric cutaway diagrams comparing an existing gravel driveway top-off with a new crowned gravel driveway build.',
    caption: 'Not to scale vertically. New-build depths and crown borrowed from the Gravel Roads Maintenance and Design Manual (SD LTAP for FHWA): Table 6, 0 to 5 heavy trucks a day; crown at least 1/2" per foot (about 4%). The manual is for low-volume roads.',
    existingPanel: {
      eyebrow: 'Option 1',
      heading: 'Existing driveway: top-off',
      ariaLabel: 'Isometric cutaway of an existing gravel driveway topped off with a fresh layer of #57 or driveway gravel over a firm existing base.',
      depthBadge: 'Top-off',
      depthSub: 'New layer',
      topLayer: '#57 or driveway gravel',
      existingBase: 'Existing firm gravel',
      subgrade: 'Packed ground',
      footerNote: 'Solid base already there: spread fresh stone on top.',
    },
    newPanel: {
      eyebrow: 'Option 2',
      heading: 'New driveway: base + crown',
      ariaLabel: 'Isometric cutaway of a new gravel driveway built 4.5 inches deep on firm ground or 6.5 inches on soft ground, using packed road base, optional geotextile fabric, #57 top gravel, and a 1/2 inch per foot rain crown.',
      depthBadge: '4.5"–6.5"+',
      depthSub: '4.5" firm · 6.5" soft',
      crownCallout: 'Crown ≥ 1/2" / ft',
      topLayer: '#57 top layer',
      roadBase: 'Packed road base',
      fabricCallout: 'Soft soil: fabric',
      subgrade: 'Native soil',
      footerNote: 'Shape the center higher so rain runs off the sides.',
    },
  },
  drivewayStoneScale: {
    figureTitle: 'Driveway stone comparison at true 1:1 scale',
    figureAriaLabel: 'Three 1:1 scale comparisons of #57 crushed stone, road base, and pea gravel beside a 0.955 inch U.S. quarter and 1 inch scale bar.',
    captionVector: 'True 1:1 scale beside a U.S. quarter (0.955") and 1" bar. #57 and road base ranges from Kentucky Transportation Cabinet specifications (2026), p. 805-16. Pea gravel has no state size; it is drawn with the No. 8 band.',
    captionPhoto: 'True 1:1 scale beside a U.S. quarter (0.955") and 1" bar. #57 and road base ranges from Kentucky Transportation Cabinet specifications (2026), p. 805-16. Calibrated top-down photos.',
    quarterLabel: '0.955"',
    inchBarLabel: '1 in',
    cards: {
      stone57: {
        title: '#57 crushed stone',
        badge: 'Best for driveways',
        detail: '1/2"–1" angular · drains fast, stays loose',
        ariaLabel: 'True 1:1 scale view of #57 crushed stone beside a 0.955 inch U.S. quarter and 1 inch scale bar. Best for driveways. 1/2 to 1 inch angular stone that drains fast and stays slightly loose.',
      },
      roadBase: {
        title: 'Road base (crusher run)',
        badge: 'Best for base layer',
        detail: 'Up to 3/4" + fines · packs hard',
        ariaLabel: 'True 1:1 scale view of road base crusher run beside a 0.955 inch U.S. quarter and 1 inch scale bar. Best for base layer. Angular stone up to 3/4 inch with fines that packs hard.',
      },
      peaGravel: {
        title: 'Pea gravel',
        badge: 'Skip for driveways',
        detail: 'Small and round · rolls under tires',
        ariaLabel: 'True 1:1 scale view of pea gravel, drawn with the No. 8 size band, beside a 0.955 inch U.S. quarter and 1 inch scale bar. Skip for driveways. Smooth rounded pebbles roll under tires.',
      },
    },
  },
  materialCards: {
    '4': {
      title: '#4 crushed stone',
      defaultBadge: 'Heavy base & drains',
      detail: '3/4"–1 1/2" angular · big drainage gaps',
      ariaSummary: 'Large 3/4 to 1 1/2 inch angular crushed stone for heavy base work and drainage.',
    },
    '57': {
      title: '#57 crushed stone',
      defaultBadge: 'Most driveways',
      detail: '1/2"–1" angular · drains fast, clean',
      ariaSummary: 'Standard 3/4-inch angular crushed stone ranging up to 1 inch with very little dust.',
    },
    '67': {
      title: '#67 crushed stone',
      defaultBadge: 'Tighter top coat',
      detail: '3/16"–3/4" angular · smoother underfoot',
      ariaSummary: 'Clean angular crushed stone 3/4 inch and smaller, one step finer than #57.',
    },
    '8': {
      title: '#8 stone chips',
      defaultBadge: 'Paths & bedding',
      detail: '3/16"–3/8" angular · easy to rake flat',
      ariaSummary: 'Small 3/16 to 3/8 inch clean crushed stone chips for walkways and pipe bedding.',
    },
    'road-base': {
      title: 'Road base (crusher run)',
      defaultBadge: 'Compacts hard',
      detail: 'Up to 3/4" + fines · locks tight',
      ariaSummary: 'Angular crushed stone with fine dust left in so it packs into a solid base.',
    },
    'pea-gravel': {
      title: 'Pea gravel',
      defaultBadge: 'Paths & play areas',
      detail: 'Small, smooth and round · gentle on bare feet',
      ariaSummary: 'Small smooth rounded pebbles for walkways, patios, and play areas.',
    },
    'river-rock': {
      title: 'River rock',
      defaultBadge: 'Beds & dry creeks',
      detail: 'Smooth and rounded · decorative earth tones',
      ariaSummary: 'Smooth river-tumbled stones for garden beds and borders.',
    },
    'crushed-concrete': {
      title: 'Crushed concrete',
      defaultBadge: 'Recycled sub-base',
      detail: 'Angular + fines · packs firm',
      ariaSummary: 'Recycled angular crushed concrete with mortar fines for sub-bases and utility pads.',
    },
    'decomposed-granite': {
      title: 'Decomposed granite',
      defaultBadge: 'Patios & paths',
      detail: 'Fine grains + fines · firm natural path',
      ariaSummary: 'Fine golden crushed granite with mineral fines that packs into a smooth walking path.',
    },
    'washed-sand': {
      title: 'Washed concrete sand',
      defaultBadge: '1" paver bedding',
      detail: 'Coarse washed grain · levels pavers flat',
      ariaSummary: 'Coarse washed sand used as a 1-inch leveling layer directly under pavers.',
    },
    topsoil: {
      title: 'Screened topsoil',
      defaultBadge: 'Lawns & beds',
      detail: 'Screened dark loam · ready to plant',
      ariaSummary: 'Screened dark topsoil free of large rocks and debris for lawns and garden beds.',
    },
    mulch: {
      title: 'Shredded bark mulch',
      defaultBadge: 'Bed cover',
      detail: 'Natural bark fiber · holds soil moisture',
      ariaSummary: 'Shredded hardwood bark mulch spread over beds to block weeds and hold moisture.',
    },
  },
  stoneSizeLadder: {
    figureTitle: 'Stone size numbers at true 1:1 scale (#4 to #8)',
    figureAriaLabel: 'Four 1:1 scale panels comparing #4, #57, #67, and #8 clean crushed stone beside a 0.955 inch U.S. quarter and 1 inch scale bar.',
    compareTitlePrefix: 'Stone size comparison at true 1:1 scale',
    captionVector: 'True 1:1 scale against a U.S. quarter (0.955") and 1" bar. A bigger size number means smaller stone. Size ranges: No. 57 from KYTC (2026), p. 805-16; Nos. 4, 67 and 8 from CTDOT Form 819, Table M.01.02-2.',
    captionPhoto: 'True 1:1 scale against a U.S. quarter (0.955") and 1" bar. Size ranges: No. 57 from KYTC (2026), p. 805-16; Nos. 4, 67 and 8 from CTDOT Form 819, Table M.01.02-2. Calibrated top-down photos.',
    badges: {
      '4': '#4 · 3/4"–1 1/2"',
      '57': '#57 · 3/16"–1"',
      '67': '#67 · 3/16"–3/4"',
      '8': '#8 · 3/16"–3/8"',
    },
  },
  frenchDrain: {
    figureTitle: 'French drain build: trench wrap and 1% slope',
    figureAriaLabel: 'Two diagrams showing a French drain gravel trench cross-section with geotextile wrap and perforated pipe, plus a 1% downhill slope away from the house.',
    caption: 'Not to scale. Washed stone about 1" (such as #57), 4" perforated pipe, geotextile fabric, 12"–18" trench, and ≥ 1% slope (1/8" per ft). Sources: LSU AgCenter Pub. 3879; UGA Green Stormwater Infrastructure demo site.',
    trenchPanel: {
      eyebrow: 'Step 1',
      heading: 'Trench layers & fabric wrap',
      ariaLabel: 'Isometric trench cutaway showing a thin topsoil and turf cap, folded geotextile fabric wrap, clean #57 crushed stone, a 4-inch perforated pipe with holes facing down, and stone bedding underneath.',
      topsoilCap: 'Thin topsoil / turf',
      fabricWrap: 'Geotextile fabric',
      stoneFill: '#57 clean stone',
      pipeCallout: '4" pipe (holes down)',
      bedDepth: '~3"',
      bedSub: 'under pipe',
      sideWidth: '12"–18" trench',
      footerNote: 'Line the trench with fabric so soil never clogs the stone gaps.',
    },
    slopePanel: {
      eyebrow: 'Step 2',
      heading: 'Slope away from the house',
      ariaLabel: 'Side profile of a house foundation with ground sloping away into a French drain trench dropping at least 1% (about 1/8 inch per foot) toward an outlet.',
      houseLabel: 'House wall',
      slopeBadge: '≥ 1% slope',
      slopeSub: '1/8" per ft',
      waterIn: 'Water seeps in',
      pipeOut: 'Drains downhill',
      footerNote: 'Gravity moves the water: drop at least 1/8 inch every foot.',
    },
  },
  paverBase: {
    figureTitle: 'Paver base build: patio vs. driveway',
    figureAriaLabel: 'Two isometric cutaways comparing a 4-inch minimum patio paver base for foot traffic with a 6-inch minimum driveway paver base for vehicle traffic.',
    caption: 'Not to scale vertically. Minimum packed dense-graded road base on well-drained soil (thicker on wet or weak soil and cold climates), compacted in 4"–6" lifts, plus 1" of concrete sand. Source: CMHA Tech Note PAV-TEC-002.',
    patioPanel: {
      eyebrow: 'Foot traffic',
      heading: 'Patio & walkway base',
      ariaLabel: 'Isometric cutaway of a paver patio showing pavers on top, 1 inch of concrete bedding sand, at least 4 inches of compacted road base, and firm native soil.',
      depthBadge: '≥ 4"',
      depthSub: 'packed lifts',
      pavers: 'Pavers + edge strip',
      beddingSand: '1" concrete sand',
      crushedBase: 'Dense road base',
      subgrade: 'Packed subgrade',
      footerNote: 'Compact in 4"–6" lifts (thinner with a 5,000 lbf plate).',
    },
    drivewayPanel: {
      eyebrow: 'Vehicle traffic',
      heading: 'Paver driveway base',
      ariaLabel: 'Isometric cutaway of a paver driveway with a car tire on top, 1 inch of concrete bedding sand, at least 6 inches of compacted dense-graded road base, optional fabric on clay or wet soil, and packed subgrade soil.',
      depthBadge: '≥ 6"',
      depthSub: 'heavy traffic',
      pavers: 'Driveway pavers',
      beddingSand: '1" concrete sand',
      heavyBase: 'Dense road base',
      fabric: 'Wet/clay soil: fabric',
      subgrade: 'Packed subgrade',
      footerNote: 'Go deeper on weak or wet soil and in freeze-thaw climates.',
    },
  },
  retainingWall: {
    figureTitle: 'Retaining wall base and drainage backfill',
    figureAriaLabel: 'Isometric cutaway of a segmental retaining wall showing a buried starter course, a compacted gravel leveling pad at least 6 inches thick and 12 inches wider than the block, at least 12 inches of clean #57 drainage stone behind the blocks, a 4-inch drain pipe, and geotextile fabric.',
    caption: 'Not to scale. From NCMA Segmental Retaining Walls Best Practices Guide (TR308): leveling pad at least 6" thick and 12" wider than the block, bury at least 6", at least 12" of drainage stone behind the blocks, 4" drain pipe. Check local permit and engineering rules.',
    panelEyebrow: 'Block wall cutaway',
    panelHeading: 'Why angular base + drainage keep walls straight',
    panelAriaLabel: 'Retaining wall cutaway diagram showing compacted crushed stone base, buried starter block, #57 drainage stone behind the blocks, perforated weep pipe, and geotextile fabric against retained soil.',
    blocksLabel: 'Wall blocks',
    buriedCallout: 'Bury ≥ 6"',
    backfillLabel: '12"+ #57 drain stone',
    fabricLabel: 'Geotextile fabric',
    weepPipeLabel: '4" drain pipe',
    baseBadge: '≥ 6"',
    baseSub: 'gravel pad',
    rearExtendLabel: 'Pad: block + 12"',
    retainedSoilLabel: 'Retained soil',
    footerNote: 'Never use sand as the structural base — compact angular road base instead.',
  },
  truckAccess: {
    figureTitle: 'Dump truck access and where the pile goes',
    figureAriaLabel: 'Two diagrams showing overhead wires, tree branches, gate clearance, and safe dump pile spots on firm ground or at the curb.',
    caption: 'Illustrative only. Delivery terms vary by supplier, and the driver makes the final safety call on site.',
    clearancePanel: {
      eyebrow: 'Check first',
      heading: 'Room to get in and tip the bed',
      ariaLabel: 'Dump truck silhouette with raised bed inside a dashed clearance zone flagging low wires, tree branches, gate width, and firm ground.',
      wiresLabel: 'Low wires',
      branchesLabel: 'Low branches',
      gateLabel: 'Clear gate & turn',
      firmGroundLabel: 'Firm ground',
      bedUpCallout: 'Bed rises high to dump',
      footerNote: 'Flag tight gates, slopes, soft lawns, or low wires before delivery.',
    },
    dropPanel: {
      eyebrow: 'Drop-off only',
      heading: 'Pick a safe drop spot',
      ariaLabel: 'Comparison showing a good drop spot on a firm driveway versus dropping at the curb or driveway end when concrete is old or cracked.',
      goodBadge: 'Good drop spot',
      goodSpot: 'Firm driveway or pad',
      cautionBadge: 'Old or cracked drive',
      curbSpot: 'Drop at end or curb',
      twoPilesNote: 'Separate materials, separate piles',
      footerNote: 'Loaded trucks are heavy: protect thin or cracked concrete at the curb.',
    },
  },
  volumeScale: {
    figureTitle: 'How big is a cubic yard — and a 5-ton load?',
    figureAriaLabel: 'Visual comparison of 1 cubic yard of gravel in a full-size pickup truck bed (about 2,500 pounds) next to a 5-ton dump pile (about 4 cubic yards).',
    caption: 'Uses 2,500 lb per cubic yard, the Ohio DOT conversion weight for No. 57 gravel (ODOT C&MS 2023, Table 410.06-1). Crushed limestone of the same size is listed at 2,400 lb. Actual weight varies with rock type and moisture.',
    yardPanel: {
      eyebrow: '1 cubic yard',
      heading: '1 cubic yard in a pickup bed',
      ariaLabel: 'Isometric diagram of 1 cubic yard (27 cubic feet) of gravel weighing about 2,500 pounds in a pickup bed.',
      badge: '1 yd³ = 27 cu ft',
      weightCallout: '~2,500 lb',
      pickupNote: '3 × 3 × 3 ft',
      footerNote: 'One yard covers 108 sq ft at 3" deep, before compaction.',
    },
    fiveTonPanel: {
      eyebrow: 'A 5-ton load',
      heading: '5 tons dumped in one pile',
      ariaLabel: 'Isometric diagram of a 5-ton gravel dump pile equal to about 4 cubic yards.',
      badge: '5 tons ≈ 4 yd³',
      yardsCallout: '≈ 4 cubic yards',
      pileNote: '10,000 lb ÷ 2,500 lb/yd³',
      footerNote: 'Weight, not bed size, limits a pickup: check the payload label in the door jamb.',
    },
  },
  primitives: {
    quarterShort: '0.955" quarter',
    oneInchShort: '1 in',
    crownSlopeShort: '≥ 1/2" / ft slope',
    drainPipeLabel: '4" perf pipe',
    truckHeightClearance: 'Clear overhead',
    truckWidthClearance: 'Clear gate & turn',
    houseGradeLine: 'Slope away',
  },
  guideSections: GUIDE_SECTION_LABELS.en,
};

const ES_LABELS: DiagramLabelDictionary = {
  drivewayCrossSection: {
    figureTitle: 'Capas de grava para entrada: renovación vs. entrada nueva',
    figureAriaLabel: 'Dos cortes isométricos que comparan rellenar una entrada de grava existente con construir una entrada nueva con base y bombeo.',
    caption: 'Escala vertical ilustrativa. Profundidades y bombeo tomados del Gravel Roads Maintenance and Design Manual (SD LTAP para FHWA): Tabla 6, 0 a 5 camiones pesados al día; bombeo mínimo 1/2" por pie (aprox. 4%). El manual es para caminos rurales.',
    existingPanel: {
      eyebrow: 'Opción 1',
      heading: 'Entrada existente: renovación',
      ariaLabel: 'Corte isométrico de una entrada de grava existente rellenada con una capa nueva de piedra #57 o grava para entrada sobre una base firme.',
      depthBadge: 'Reposición',
      depthSub: 'Capa nueva',
      topLayer: '#57 o grava de entrada',
      existingBase: 'Grava firme existente',
      subgrade: 'Suelo compactado',
      footerNote: 'Base firme lista: extienda piedra nueva encima.',
    },
    newPanel: {
      eyebrow: 'Opción 2',
      heading: 'Entrada nueva: base + bombeo',
      ariaLabel: 'Corte isométrico de una entrada nueva de 4.5 pulgadas en suelo firme o 6.5 pulgadas en terreno blando, con base para camino, tela geotextil opcional, piedra #57 arriba y bombeo de 1/2 pulgada por pie.',
      depthBadge: '4.5"–6.5"+',
      depthSub: '4.5" firme · 6.5" blando',
      crownCallout: 'Bombeo ≥ 1/2" / pie',
      topLayer: 'Capa superior #57',
      roadBase: 'Base para camino',
      fabricCallout: 'Suelo blando: tela',
      subgrade: 'Suelo natural',
      footerNote: 'Deje el centro más alto para que el agua escurra.',
    },
  },
  drivewayStoneScale: {
    figureTitle: 'Comparación de piedra para entrada a escala real 1:1',
    figureAriaLabel: 'Tres vistas a escala real 1:1 de piedra triturada #57, base para camino y gravilla redonda junto a una moneda de 25 centavos (0.955 pulgadas) y una barra de 1 pulgada.',
    captionVector: 'Escala real 1:1 junto a moneda de 25¢ (0.955") y barra de 1". Rangos de #57 y base según el Kentucky Transportation Cabinet (2026), p. 805-16. La gravilla no tiene tamaño estatal; se dibuja con la banda No. 8.',
    captionPhoto: 'Escala real 1:1 junto a moneda de 25¢ (0.955") y barra de 1". Rangos de #57 y base según KYTC (2026), p. 805-16. Fotos calibradas desde arriba.',
    quarterLabel: '0.955"',
    inchBarLabel: '1 pulg',
    cards: {
      stone57: {
        title: 'Piedra triturada #57',
        badge: 'Mejor para entradas',
        detail: '1/2"–1" angular · drena rápido, queda suelta',
        ariaLabel: 'Vista a escala real 1:1 de piedra triturada #57 junto a una moneda de 0.955 pulgadas y barra de 1 pulgada. Mejor para entradas. Piedra angular de 1/2 a 1 pulgada que drena rápido.',
      },
      roadBase: {
        title: 'Base para camino',
        badge: 'Mejor para capa base',
        detail: 'Hasta 3/4" + finos · compacta firme',
        ariaLabel: 'Vista a escala real 1:1 de base para camino junto a una moneda de 0.955 pulgadas y barra de 1 pulgada. Mejor para capa base. Piedra angular hasta 3/4 de pulgada con finos que compacta firme.',
      },
      peaGravel: {
        title: 'Gravilla redonda',
        badge: 'Evitar en entradas',
        detail: 'Pequeña y redonda · rueda bajo las llantas',
        ariaLabel: 'Vista a escala real 1:1 de gravilla redonda, dibujada con la banda No. 8, junto a una moneda de 0.955 pulgadas y barra de 1 pulgada. Evitar en entradas. Piedra redonda que rueda bajo las llantas.',
      },
    },
  },
  materialCards: {
    '4': {
      title: 'Piedra triturada #4',
      defaultBadge: 'Base pesada y drenaje',
      detail: '3/4"–1 1/2" angular · drenaje amplio',
      ariaSummary: 'Piedra triturada angular grande de 3/4 a 1 1/2 pulgadas para bases pesadas y drenaje.',
    },
    '57': {
      title: 'Piedra triturada #57',
      defaultBadge: 'Entradas comunes',
      detail: '1/2"–1" angular · limpia, drena rápido',
      ariaSummary: 'Piedra triturada angular de 3/4 de pulgada hasta 1 pulgada, casi sin polvo.',
    },
    '67': {
      title: 'Piedra triturada #67',
      defaultBadge: 'Capa más pareja',
      detail: '3/16"–3/4" angular · más suave al pisar',
      ariaSummary: 'Piedra triturada limpia de 3/4 de pulgada o menos, un poco más fina que la #57.',
    },
    '8': {
      title: 'Piedra chica #8',
      defaultBadge: 'Caminos y camas',
      detail: '3/16"–3/8" angular · fácil de nivelar',
      ariaSummary: 'Piedra triturada limpia de 3/16 a 3/8 de pulgada para senderos y cama de tubos.',
    },
    'road-base': {
      title: 'Base para camino',
      defaultBadge: 'Compacta firme',
      detail: 'Hasta 3/4" + finos · traba sólido',
      ariaSummary: 'Piedra angular con finos y polvo que se compacta en una capa base firme.',
    },
    'pea-gravel': {
      title: 'Gravilla redonda',
      defaultBadge: 'Caminos y juegos',
      detail: 'Pequeña, lisa y redonda · suave para descalzos',
      ariaSummary: 'Piedras pequeñas y redondeadas para senderos y zonas de juego.',
    },
    'river-rock': {
      title: 'Piedra de río',
      defaultBadge: 'Jardines y bordes',
      detail: 'Lisa y redondeada · tonos tierra naturales',
      ariaSummary: 'Piedras lisas de río para jardines y bordes decorativos.',
    },
    'crushed-concrete': {
      title: 'Concreto triturado',
      defaultBadge: 'Sub-base reciclada',
      detail: 'Angular + finos · compacta sólido',
      ariaSummary: 'Concreto reciclado triturado con finos para sub-bases y plataformas.',
    },
    'decomposed-granite': {
      title: 'Granito descompuesto',
      defaultBadge: 'Patios y senderos',
      detail: 'Grano fino + finos · piso firme natural',
      ariaSummary: 'Granito fino con polvo mineral que se compacta en senderos y patios.',
    },
    'washed-sand': {
      title: 'Arena lavada',
      defaultBadge: 'Cama de 1" adoquín',
      detail: 'Grano lavado · nivela adoquines',
      ariaSummary: 'Arena lavada gruesa para capa niveladora de 1 pulgada bajo adoquines.',
    },
    topsoil: {
      title: 'Tierra vegetal cernida',
      defaultBadge: 'Césped y jardines',
      detail: 'Tierra oscura cernida · lista para sembrar',
      ariaSummary: 'Tierra vegetal cernida sin piedras grandes para césped y camas de jardín.',
    },
    mulch: {
      title: 'Mantillo de corteza',
      defaultBadge: 'Cubre camas',
      detail: 'Corteza triturada · guarda humedad',
      ariaSummary: 'Mantillo de corteza natural sobre las camas para frenar malezas y retener humedad.',
    },
  },
  stoneSizeLadder: {
    figureTitle: 'Números de tamaño de piedra a escala real 1:1 (#4 a #8)',
    figureAriaLabel: 'Cuatro paneles a escala real 1:1 comparando piedra triturada limpia #4, #57, #67 y #8 junto a una moneda de 0.955 pulgadas y barra de 1 pulgada.',
    compareTitlePrefix: 'Comparación de tamaños a escala real 1:1',
    captionVector: 'Escala real 1:1 junto a moneda de 25¢ (0.955") y barra de 1". Número más alto = piedra más pequeña. Rangos: No. 57 de KYTC (2026), p. 805-16; Nos. 4, 67 y 8 de CTDOT Form 819, Tabla M.01.02-2.',
    captionPhoto: 'Escala real 1:1 junto a moneda de 25¢ (0.955") y barra de 1". Rangos: No. 57 de KYTC (2026), p. 805-16; Nos. 4, 67 y 8 de CTDOT Form 819, Tabla M.01.02-2. Fotos calibradas.',
    badges: {
      '4': '#4 · 3/4"–1 1/2"',
      '57': '#57 · 3/16"–1"',
      '67': '#67 · 3/16"–3/4"',
      '8': '#8 · 3/16"–3/8"',
    },
  },
  frenchDrain: {
    figureTitle: 'Drenaje francés: envoltura de zanja y pendiente 1%',
    figureAriaLabel: 'Dos diagramas que muestran un corte de zanja de drenaje francés con tela geotextil y tubo perforado, y la pendiente mínima de 1% alejando el agua de la casa.',
    caption: 'Escala ilustrativa. Piedra lavada de aprox. 1" (como #57), tubo perforado de 4", tela geotextil, zanja de 12"–18" y pendiente ≥ 1% (1/8" por pie). Fuentes: LSU AgCenter Pub. 3879; sitio demostrativo de infraestructura verde de UGA.',
    trenchPanel: {
      eyebrow: 'Paso 1',
      heading: 'Capas de zanja y tela',
      ariaLabel: 'Corte isométrico de zanja con una capa fina de tierra y césped arriba, tela geotextil, piedra limpia #57, tubo perforado de 4 pulgadas con hoyos abajo y cama de piedra.',
      topsoilCap: 'Capa fina tierra / césped',
      fabricWrap: 'Tela geotextil',
      stoneFill: 'Piedra limpia #57',
      pipeCallout: 'Tubo 4" (hoyos abajo)',
      bedDepth: '~3"',
      bedSub: 'bajo el tubo',
      sideWidth: 'Zanja de 12"–18"',
      footerNote: 'Forre la zanja con tela para que la tierra no tape la grava.',
    },
    slopePanel: {
      eyebrow: 'Paso 2',
      heading: 'Pendiente fuera de la casa',
      ariaLabel: 'Perfil lateral de muro de casa con terreno en pendiente hacia un drenaje francés que baja al menos 1% (aprox. 1/8 de pulgada por pie) hacia la salida.',
      houseLabel: 'Muro de casa',
      slopeBadge: 'Pendiente ≥ 1%',
      slopeSub: '1/8" por pie',
      waterIn: 'El agua se filtra',
      pipeOut: 'Sale cuesta abajo',
      footerNote: 'La gravedad mueve el agua: baje al menos 1/8" por cada pie.',
    },
  },
  paverBase: {
    figureTitle: 'Base para adoquines: patio vs. entrada de autos',
    figureAriaLabel: 'Dos cortes isométricos comparando base mínima de 4 pulgadas para patio peatonal con base mínima de 6 pulgadas para entrada vehicular.',
    caption: 'Escala vertical ilustrativa. Profundidad mínima compactada en suelo con buen drenaje (más profunda en suelo húmedo o clima frío), compactada en capas de 4"–6", más 1" de arena de concreto. Fuente: CMHA Tech Note PAV-TEC-002.',
    patioPanel: {
      eyebrow: 'Paso peatonal',
      heading: 'Base para patio y sendero',
      ariaLabel: 'Corte isométrico de patio con adoquines, 1 pulgada de arena de concreto, mínimo 4 pulgadas de base de camino compactada y suelo firme.',
      depthBadge: '≥ 4"',
      depthSub: 'capas compactadas',
      pavers: 'Adoquines + borde',
      beddingSand: '1" arena concreto',
      crushedBase: 'Base de camino',
      subgrade: 'Suelo compactado',
      footerNote: 'Compacte en capas de 4"–6" (más finas con placa de 5,000 lbf).',
    },
    drivewayPanel: {
      eyebrow: 'Paso de autos',
      heading: 'Base para entrada de adoquín',
      ariaLabel: 'Corte isométrico de entrada vehicular con adoquines, llanta de auto, 1 pulgada de arena de concreto, mínimo 6 pulgadas de base de camino compactada y tela opcional en arcilla o suelo húmedo.',
      depthBadge: '≥ 6"',
      depthSub: 'tráfico pesado',
      pavers: 'Adoquín vehicular',
      beddingSand: '1" arena concreto',
      heavyBase: 'Base de camino',
      fabric: 'Arcilla/húmedo: tela',
      subgrade: 'Suelo compactado',
      footerNote: 'Aumente el espesor en suelos húmedos o climas con heladas.',
    },
  },
  retainingWall: {
    figureTitle: 'Base y drenaje trasero para muro de contención',
    figureAriaLabel: 'Corte isométrico de muro de contención mostrando primera hilada enterrada, base niveladora de grava compactada de al menos 6 pulgadas y 12 pulgadas más ancha que el bloque, al menos 12 pulgadas de grava #57 de drenaje, tubo perforado de 4 pulgadas y tela geotextil.',
    caption: 'Escala ilustrativa. Según la guía NCMA Segmental Retaining Walls Best Practices (TR308): base niveladora de al menos 6" y 12" más ancha que el bloque, enterrar al menos 6", al menos 12" de grava de drenaje detrás de los bloques, tubo de 4". Revise las reglas locales de permisos e ingeniería.',
    panelEyebrow: 'Corte de muro',
    panelHeading: 'Base angular y drenaje evitan que el muro se incline',
    panelAriaLabel: 'Corte de muro de contención con base de piedra triturada compactada, primer bloque enterrado, grava #57 atrás, tubo de drenaje y tela geotextil.',
    blocksLabel: 'Bloques del muro',
    buriedCallout: 'Entierre ≥ 6"',
    backfillLabel: '12"+ grava #57',
    fabricLabel: 'Tela geotextil',
    weepPipeLabel: 'Tubo dren 4"',
    baseBadge: '≥ 6"',
    baseSub: 'base de grava',
    rearExtendLabel: 'Base: bloque + 12"',
    retainedSoilLabel: 'Tierra retenida',
    footerNote: 'Nunca use arena como base estructural; compacte base angular.',
  },
  truckAccess: {
    figureTitle: 'Acceso del camión de volteo y lugar de descarga',
    figureAriaLabel: 'Dos diagramas que muestran cables bajos, ramas, portones y lugares seguros de descarga sobre suelo firme o en la acera.',
    caption: 'Solo ilustrativo. Las condiciones de entrega varían según el proveedor y el conductor decide el punto seguro en sitio.',
    clearancePanel: {
      eyebrow: 'Revise antes',
      heading: 'Espacio para entrar y levantar la caja',
      ariaLabel: 'Silueta de camión de volteo con caja levantada dentro de zona punteada señalando cables bajos, ramas, portón y suelo firme.',
      wiresLabel: 'Cables bajos',
      branchesLabel: 'Ramas bajas',
      gateLabel: 'Portón y giro libre',
      firmGroundLabel: 'Terreno firme',
      bedUpCallout: 'La caja sube al descargar',
      footerNote: 'Avise sobre portones angostos, pendientes, césped blando o cables.',
    },
    dropPanel: {
      eyebrow: 'Solo descarga',
      heading: 'Elija un punto seguro',
      ariaLabel: 'Comparación entre descarga segura en entrada firme y descarga al inicio de la entrada o acera cuando el concreto está viejo o agrietado.',
      goodBadge: 'Buen punto',
      goodSpot: 'Entrada o losa firme',
      cautionBadge: 'Entrada vieja o fina',
      curbSpot: 'Descarga al inicio',
      twoPilesNote: 'Cada material en su propia pila',
      footerNote: 'Un camión cargado pesa mucho: cuide el concreto viejo descargando al frente.',
    },
  },
  volumeScale: {
    figureTitle: '¿Qué tamaño tiene 1 yarda cúbica — y una carga de 5 toneladas?',
    figureAriaLabel: 'Comparación visual de 1 yarda cúbica de grava en la caja de una camioneta pickup (unas 2,500 libras) frente a una pila de 5 toneladas (unas 4 yardas cúbicas).',
    caption: 'Usa 2,500 lb por yarda cúbica, el peso de conversión de Ohio DOT para grava No. 57 (ODOT C&MS 2023, Tabla 410.06-1). La caliza triturada del mismo tamaño figura con 2,400 lb. El peso real varía según la roca y la humedad.',
    yardPanel: {
      eyebrow: '1 yarda cúbica',
      heading: '1 yarda cúbica en una pickup',
      ariaLabel: 'Diagrama isométrico de 1 yarda cúbica (27 pies cúbicos) de grava de unas 2,500 libras en la caja de una pickup.',
      badge: '1 yd³ = 27 pies³',
      weightCallout: '~2,500 lb',
      pickupNote: '3 × 3 × 3 pies',
      footerNote: 'Una yarda cubre 108 pies² a 3" de espesor, antes de compactar.',
    },
    fiveTonPanel: {
      eyebrow: 'Una carga de 5 toneladas',
      heading: '5 toneladas en una sola pila',
      ariaLabel: 'Diagrama isométrico de una pila de 5 toneladas de grava equivalente a unas 4 yardas cúbicas.',
      badge: '5 ton ≈ 4 yd³',
      yardsCallout: '≈ 4 yardas cúbicas',
      pileNote: '10,000 lb ÷ 2,500 lb/yd³',
      footerNote: 'El peso, no el tamaño de la caja, limita una pickup: revise la etiqueta de carga en la puerta.',
    },
  },
  primitives: {
    quarterShort: 'Moneda 0.955"',
    oneInchShort: '1 pulg',
    crownSlopeShort: 'Pendiente ≥ 1/2"/pie',
    drainPipeLabel: 'Tubo perf. 4"',
    truckHeightClearance: 'Altura libre',
    truckWidthClearance: 'Portón y giro',
    houseGradeLine: 'Pendiente afuera',
  },
  guideSections: GUIDE_SECTION_LABELS.es,
};

export const DIAGRAM_LABELS: Readonly<Record<Locale, DiagramLabelDictionary>> = {
  en: EN_LABELS,
  es: ES_LABELS,
};

export function getDiagramLabels(locale: Locale = 'en'): DiagramLabelDictionary {
  return DIAGRAM_LABELS[locale];
}
