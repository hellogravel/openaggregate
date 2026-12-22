/**
 * Material gradations and build specifications used by the diagrams.
 * Every number here must have a public source; gallery/SOURCES.md lists them with status.
 * - No. 57 and dense-graded base: Kentucky Transportation Cabinet Standard Specifications
 *   (2026), Division 800, Sizes of Coarse Aggregates table, p. 805-16.
 * - Nos. 4, 67 and 8: Connecticut DOT Form 819 (with January 2026 supplements), Table M.01.02-2.
 * - Driveway depths and crown: Gravel Roads: Maintenance and Design Manual (South Dakota LTAP
 *   for FHWA), Appendix A Table 6 and the crown section.
 * Pea gravel, river rock, crushed concrete and decomposed granite have no state size table.
 * They are drawn with a borrowed state band (named on each entry) and no size is claimed for them.
 */

export const US_QUARTER_DIAMETER_IN = 0.955;
export const US_QUARTER_DIAMETER_MM = 24.26;
export const US_DIME_DIAMETER_IN = 0.705;
export const US_DIME_DIAMETER_MM = 17.91;
export const SCALE_BAR_IN = 1.0;

export type CleanStoneGrade = '4' | '57' | '67' | '8';
export type CatalogScaleMaterialId =
  | CleanStoneGrade
  | 'road-base'
  | 'pea-gravel'
  | 'river-rock'
  | 'crushed-concrete'
  | 'decomposed-granite'
  | 'washed-sand'
  | 'topsoil'
  | 'mulch';

export type MaterialTextureId =
  | CatalogScaleMaterialId
  | 'subgrade-soil'
  | 'geotextile-fabric'
  | 'poured-concrete';

export type StoneShape = 'angular-clean' | 'angular-with-fines' | 'rounded-smooth';

export interface SievePassingLimit {
  readonly sieveLabel: string;
  readonly openingIn: number;
  readonly openingMm: number;
  readonly minPercent: number;
  readonly maxPercent: number;
}

export interface StoneGradationSpec {
  readonly id: CleanStoneGrade | 'road-base' | 'pea-gravel' | 'river-rock' | 'crushed-concrete' | 'decomposed-granite';
  readonly standard: 'State size number' | 'State dense-graded base' | 'Borrowed band';
  /** For a borrowed band, the state size whose band the texture is drawn with. */
  readonly drawnWith?: string;
  readonly shape: StoneShape;
  /** Bottom of the primary nominal range in inches (e.g. No. 4 sieve = 0.1875"). */
  readonly nominalMinIn: number;
  /** Top of the primary nominal range in inches (e.g. #57 = 1.0"). */
  readonly nominalMaxIn: number;
  /** Top sieve through which 100% passes, in inches. */
  readonly maxPassIn: number;
  /** Typical bulk piece diameter range rendered in 1:1 macro patches, in inches. */
  readonly typicalMinIn: number;
  readonly typicalMaxIn: number;
  /** Whether the material contains binding fines/dust. */
  readonly hasFines: boolean;
  /** Maximum percent passing No. 4 (4.75 mm) sieve when specified. */
  readonly maxPassingNo4Pct?: number;
  readonly sieveLimits: readonly SievePassingLimit[];
}

/** Color family a band texture is drawn in. Art direction only: it states nothing about size. */
export type TextureTone =
  | 'stone'
  | 'pebble'
  | 'sand'
  | 'concrete'
  | 'granite'
  | 'dark'
  | 'lava'
  | 'white'
  | 'shell'
  | 'glass'
  | 'slag';

/**
 * What the texture generator needs to draw a bed of stones from one percent-passing band.
 * STONE_SPECS entries fit this shape; records.ts builds one from a material record's band.
 */
export interface BandTextureSpec {
  readonly id: string;
  readonly shape: StoneShape;
  readonly maxPassIn: number;
  readonly typicalMinIn: number;
  readonly typicalMaxIn: number;
  readonly hasFines: boolean;
  readonly sieveLimits: readonly SievePassingLimit[];
  readonly tone?: TextureTone;
  /** Smallest stone drawn in a bed with fines, in inches. Defaults to 0.06. */
  readonly finesFloorIn?: number;
}

export const STONE_SPECS: Readonly<Record<StoneGradationSpec['id'], StoneGradationSpec>> = {
  '4': {
    id: '4',
    standard: 'State size number',
    shape: 'angular-clean',
    nominalMinIn: 0.75,
    nominalMaxIn: 1.5,
    maxPassIn: 2.0,
    typicalMinIn: 0.8,
    typicalMaxIn: 1.5,
    hasFines: false,
    sieveLimits: [
      { sieveLabel: '2 in', openingIn: 2.0, openingMm: 50, minPercent: 100, maxPercent: 100 },
      { sieveLabel: '1 1/2 in', openingIn: 1.5, openingMm: 37.5, minPercent: 90, maxPercent: 100 },
      { sieveLabel: '1 in', openingIn: 1.0, openingMm: 25, minPercent: 20, maxPercent: 55 },
      { sieveLabel: '3/4 in', openingIn: 0.75, openingMm: 19, minPercent: 0, maxPercent: 15 },
      { sieveLabel: '3/8 in', openingIn: 0.375, openingMm: 9.5, minPercent: 0, maxPercent: 5 },
    ],
  },
  '57': {
    id: '57',
    standard: 'State size number',
    shape: 'angular-clean',
    nominalMinIn: 0.1875,
    nominalMaxIn: 1.0,
    maxPassIn: 1.5,
    typicalMinIn: 0.45,
    typicalMaxIn: 1.0,
    hasFines: false,
    maxPassingNo4Pct: 10,
    sieveLimits: [
      { sieveLabel: '1 1/2 in', openingIn: 1.5, openingMm: 37.5, minPercent: 100, maxPercent: 100 },
      { sieveLabel: '1 in', openingIn: 1.0, openingMm: 25, minPercent: 95, maxPercent: 100 },
      { sieveLabel: '1/2 in', openingIn: 0.5, openingMm: 12.5, minPercent: 25, maxPercent: 60 },
      { sieveLabel: 'No. 4', openingIn: 0.1875, openingMm: 4.75, minPercent: 0, maxPercent: 10 },
      { sieveLabel: 'No. 8', openingIn: 0.093, openingMm: 2.36, minPercent: 0, maxPercent: 5 },
    ],
  },
  '67': {
    id: '67',
    standard: 'State size number',
    shape: 'angular-clean',
    nominalMinIn: 0.1875,
    nominalMaxIn: 0.75,
    maxPassIn: 1.0,
    typicalMinIn: 0.35,
    typicalMaxIn: 0.75,
    hasFines: false,
    maxPassingNo4Pct: 10,
    sieveLimits: [
      { sieveLabel: '1 in', openingIn: 1.0, openingMm: 25, minPercent: 100, maxPercent: 100 },
      { sieveLabel: '3/4 in', openingIn: 0.75, openingMm: 19, minPercent: 90, maxPercent: 100 },
      { sieveLabel: '3/8 in', openingIn: 0.375, openingMm: 9.5, minPercent: 20, maxPercent: 55 },
      { sieveLabel: 'No. 4', openingIn: 0.1875, openingMm: 4.75, minPercent: 0, maxPercent: 10 },
      { sieveLabel: 'No. 8', openingIn: 0.093, openingMm: 2.36, minPercent: 0, maxPercent: 5 },
    ],
  },
  '8': {
    id: '8',
    standard: 'State size number',
    shape: 'angular-clean',
    nominalMinIn: 0.093,
    nominalMaxIn: 0.375,
    maxPassIn: 0.5,
    typicalMinIn: 0.1875,
    typicalMaxIn: 0.375,
    hasFines: false,
    sieveLimits: [
      { sieveLabel: '1/2 in', openingIn: 0.5, openingMm: 12.5, minPercent: 100, maxPercent: 100 },
      { sieveLabel: '3/8 in', openingIn: 0.375, openingMm: 9.5, minPercent: 85, maxPercent: 100 },
      { sieveLabel: 'No. 4', openingIn: 0.1875, openingMm: 4.75, minPercent: 10, maxPercent: 30 },
      { sieveLabel: 'No. 8', openingIn: 0.093, openingMm: 2.36, minPercent: 0, maxPercent: 10 },
      { sieveLabel: 'No. 16', openingIn: 0.0469, openingMm: 1.18, minPercent: 0, maxPercent: 5 },
    ],
  },
  'road-base': {
    id: 'road-base',
    standard: 'State dense-graded base',
    shape: 'angular-with-fines',
    nominalMinIn: 0.0,
    nominalMaxIn: 0.75,
    maxPassIn: 1.0,
    typicalMinIn: 0.12,
    typicalMaxIn: 0.75,
    hasFines: true,
    sieveLimits: [
      // KYTC Section 805 Dense Graded Aggregate (2026): 1 in 100; 3/4 in 70-100; 3/8 in 50-80;
      // No. 4 30-65; No. 30 10-40; No. 200 4-13.
      { sieveLabel: '1 in', openingIn: 1.0, openingMm: 25, minPercent: 100, maxPercent: 100 },
      { sieveLabel: '3/4 in', openingIn: 0.75, openingMm: 19, minPercent: 70, maxPercent: 100 },
      { sieveLabel: '3/8 in', openingIn: 0.375, openingMm: 9.5, minPercent: 50, maxPercent: 80 },
      { sieveLabel: 'No. 4', openingIn: 0.1875, openingMm: 4.75, minPercent: 30, maxPercent: 65 },
      { sieveLabel: 'No. 30', openingIn: 0.0234, openingMm: 0.6, minPercent: 10, maxPercent: 40 },
      { sieveLabel: 'No. 200', openingIn: 0.0029, openingMm: 0.075, minPercent: 4, maxPercent: 13 },
    ],
  },
  'pea-gravel': {
    id: 'pea-gravel',
    standard: 'Borrowed band',
    drawnWith: 'No. 8 (CTDOT Table M.01.02-2; same band in KYTC p. 805-16)',
    shape: 'rounded-smooth',
    nominalMinIn: 0.093,
    nominalMaxIn: 0.375,
    maxPassIn: 0.5,
    typicalMinIn: 0.1875,
    typicalMaxIn: 0.375,
    hasFines: false,
    sieveLimits: [
      { sieveLabel: '1/2 in', openingIn: 0.5, openingMm: 12.5, minPercent: 100, maxPercent: 100 },
      { sieveLabel: '3/8 in', openingIn: 0.375, openingMm: 9.5, minPercent: 85, maxPercent: 100 },
      { sieveLabel: 'No. 4', openingIn: 0.1875, openingMm: 4.75, minPercent: 10, maxPercent: 30 },
      { sieveLabel: 'No. 8', openingIn: 0.093, openingMm: 2.36, minPercent: 0, maxPercent: 10 },
      { sieveLabel: 'No. 16', openingIn: 0.0469, openingMm: 1.18, minPercent: 0, maxPercent: 5 },
    ],
  },
  'river-rock': {
    id: 'river-rock',
    standard: 'Borrowed band',
    drawnWith: 'No. 4 (CTDOT Table M.01.02-2; same band in KYTC p. 805-16)',
    shape: 'rounded-smooth',
    nominalMinIn: 0.75,
    nominalMaxIn: 1.5,
    maxPassIn: 2.0,
    typicalMinIn: 0.8,
    typicalMaxIn: 1.5,
    hasFines: false,
    sieveLimits: [
      { sieveLabel: '2 in', openingIn: 2.0, openingMm: 50, minPercent: 100, maxPercent: 100 },
      { sieveLabel: '1 1/2 in', openingIn: 1.5, openingMm: 37.5, minPercent: 90, maxPercent: 100 },
      { sieveLabel: '1 in', openingIn: 1.0, openingMm: 25, minPercent: 20, maxPercent: 55 },
      { sieveLabel: '3/4 in', openingIn: 0.75, openingMm: 19, minPercent: 0, maxPercent: 15 },
      { sieveLabel: '3/8 in', openingIn: 0.375, openingMm: 9.5, minPercent: 0, maxPercent: 5 },
    ],
  },
  'crushed-concrete': {
    id: 'crushed-concrete',
    standard: 'Borrowed band',
    drawnWith: 'Dense Graded Aggregate (KYTC p. 805-16)',
    shape: 'angular-with-fines',
    nominalMinIn: 0.0,
    nominalMaxIn: 0.75,
    maxPassIn: 1.0,
    typicalMinIn: 0.14,
    typicalMaxIn: 0.75,
    hasFines: true,
    sieveLimits: [
      { sieveLabel: '1 in', openingIn: 1.0, openingMm: 25, minPercent: 100, maxPercent: 100 },
      { sieveLabel: '3/4 in', openingIn: 0.75, openingMm: 19, minPercent: 70, maxPercent: 100 },
      { sieveLabel: '3/8 in', openingIn: 0.375, openingMm: 9.5, minPercent: 50, maxPercent: 80 },
      { sieveLabel: 'No. 4', openingIn: 0.1875, openingMm: 4.75, minPercent: 30, maxPercent: 65 },
      { sieveLabel: 'No. 30', openingIn: 0.0234, openingMm: 0.6, minPercent: 10, maxPercent: 40 },
      { sieveLabel: 'No. 200', openingIn: 0.0029, openingMm: 0.075, minPercent: 4, maxPercent: 13 },
    ],
  },
  'decomposed-granite': {
    id: 'decomposed-granite',
    standard: 'Borrowed band',
    drawnWith: 'Size No. 10 screenings (KYTC p. 805-16)',
    shape: 'angular-with-fines',
    nominalMinIn: 0.0,
    nominalMaxIn: 0.1875,
    maxPassIn: 0.375,
    typicalMinIn: 0.06,
    typicalMaxIn: 0.1875,
    hasFines: true,
    sieveLimits: [
      { sieveLabel: '3/8 in', openingIn: 0.375, openingMm: 9.5, minPercent: 100, maxPercent: 100 },
      { sieveLabel: 'No. 4', openingIn: 0.1875, openingMm: 4.75, minPercent: 85, maxPercent: 100 },
      { sieveLabel: 'No. 100', openingIn: 0.0059, openingMm: 0.15, minPercent: 10, maxPercent: 30 },
    ],
  },
};

export interface DrivewayBuildSpecs {
  readonly newFirmMinIn: number;
  readonly newMediumMinIn: number;
  readonly newSoftMinIn: number;
  readonly crownSlopeInPerFt: number;
  readonly crownSlopePct: number;
  readonly lowTruckThresholdPerDay: number;
}

/**
 * Gravel Roads: Maintenance and Design Manual (South Dakota LTAP for FHWA, 2000):
 * Appendix A Table 6, 0 to 5 heavy trucks a day, total gravel 4.5 / 5.5 / 6.5 in by subgrade;
 * crown section, "at least 1/2 inch of crown per foot (approximately 4%)".
 * https://www.epa.gov/sites/default/files/2015-10/documents/2003_07_24_nps_gravelroads_gravelroads.pdf
 * The manual is for low-volume roads; the driveway picture borrows it.
 */
export const DRIVEWAY_BUILD_SPECS: DrivewayBuildSpecs = {
  newFirmMinIn: 4.5,
  newMediumMinIn: 5.5,
  newSoftMinIn: 6.5,
  crownSlopeInPerFt: 0.5,
  crownSlopePct: 4,
  lowTruckThresholdPerDay: 5,
};

export interface FrenchDrainSpecs {
  readonly stoneTypicalIn: number;
  readonly pipeDiameterIn: number;
  readonly pipeAboveTrenchBottomIn: number;
  readonly trenchWidthMinIn: number;
  readonly trenchWidthMaxIn: number;
  readonly trenchDepthMinIn: number;
  readonly trenchDepthMaxIn: number;
  readonly minSlopePct: number;
  readonly minSlopeInPerFt: number;
}

/**
 * LSU AgCenter Pub. 3879, Installing and Maintaining a French Drain (2023): trench 12 to 18 in
 * wide and 18 to 24 in deep, 4 in perforated pipe, washed gravel typically 1 in.
 * https://www.lsuagcenter.com/articles/page1684941508413
 * UGA Green Stormwater Infrastructure Demo Site, Stop 2: French Drain: pipe perforated on the
 * underside, 3 in above the trench bottom, minimum slope 1% (about 1/8 in per ft).
 * https://urbanstorm.org/stop-2-french-drain/
 */
export const FRENCH_DRAIN_SPECS: FrenchDrainSpecs = {
  stoneTypicalIn: 1,
  pipeDiameterIn: 4,
  pipeAboveTrenchBottomIn: 3,
  trenchWidthMinIn: 12,
  trenchWidthMaxIn: 18,
  trenchDepthMinIn: 18,
  trenchDepthMaxIn: 24,
  minSlopePct: 1,
  minSlopeInPerFt: 0.125,
};

export interface PaverBaseSpecs {
  readonly patioBaseMinIn: number;
  readonly drivewayBaseMinIn: number;
  readonly beddingSandIn: number;
  readonly compactionLiftMinIn: number;
  readonly compactionLiftMaxIn: number;
}

/**
 * CMHA Tech Note PAV-TEC-002, Construction of Interlocking Concrete Pavements: base at least
 * 4 in for patios and walks and 6 in for residential driveways on well-drained soil, compacted
 * in 4 to 6 in lifts, bedding sand screeded to a nominal 1 in.
 * https://www.cmha.org/resource/pav-tec-002/
 */
export const PAVER_BASE_SPECS: PaverBaseSpecs = {
  patioBaseMinIn: 4,
  drivewayBaseMinIn: 6,
  beddingSandIn: 1,
  compactionLiftMinIn: 4,
  compactionLiftMaxIn: 6,
};

export interface RetainingWallSpecs {
  readonly levelingPadMinIn: number;
  readonly levelingPadExtraWidthIn: number;
  readonly minEmbedmentIn: number;
  readonly embedmentFractionOfExposedHeight: number;
  readonly gravelFillBehindUnitMinIn: number;
  readonly unitAndGravelMinIn: number;
  readonly drainPipeIn: number;
  readonly maxCompactionLiftIn: number;
}

/**
 * NCMA TR308, Segmental Retaining Walls Best Practices Guide (2017): leveling pad at least 6 in
 * thick and 12 in wider than the unit depth (Section 5.2 and inspection checklist); minimum
 * embedment H'/20 for level ground in front, never under 6 in (Figure 1.3-1); at least 12 in of
 * gravel fill behind the units (Figure 1); drain pipe typically 4 in (Figure 4); lifts no more
 * than 8 in (Figure 1). CMHA SRW-MAN-002-24 §3.5 also requires 24 in combined unit and gravel.
 */
export const RETAINING_WALL_SPECS: RetainingWallSpecs = {
  levelingPadMinIn: 6,
  levelingPadExtraWidthIn: 12,
  minEmbedmentIn: 6,
  embedmentFractionOfExposedHeight: 1 / 20,
  gravelFillBehindUnitMinIn: 12,
  unitAndGravelMinIn: 24,
  drainPipeIn: 4,
  maxCompactionLiftIn: 8,
};

export interface VolumeEquivalenceSpecs {
  readonly cubicFeetPerYard: number;
  readonly gravelTonsPerYard: number;
  readonly gravelLbsPerYard: number;
  readonly yardsPerTonGravel: number;
  readonly sampleOrderTons: number;
  readonly sampleOrderYards: number;
}

/**
 * Unit weight: Ohio DOT Construction & Material Specifications (2023, online 07/17/2026),
 * Table 410.06-1 conversion weight for gravel Nos. 4 and 57: 2,500 lb per cubic yard.
 * https://www.dot.state.oh.us/Divisions/ConstructionMgt/OnlineDocs/Specifications/2023_CMS_07172026_for_web_Letter%20size.pdf
 */
export const VOLUME_EQUIVALENCE_SPECS: VolumeEquivalenceSpecs = {
  cubicFeetPerYard: 27,
  gravelTonsPerYard: 1.25,
  gravelLbsPerYard: 2500,
  yardsPerTonGravel: 0.8,
  sampleOrderTons: 5,
  sampleOrderYards: 4,
};

export interface TruckAccessPolicySpecs {
  readonly dropOffOnly: true;
  readonly driverFinalCall: true;
  readonly separateTruckPerMaterial: true;
}

/** General site-safety cues shown in the truck access diagram. Not any supplier's policy. */
export const TRUCK_ACCESS_SPECS: TruckAccessPolicySpecs = {
  dropOffOnly: true,
  driverFinalCall: true,
  separateTruckPerMaterial: true,
};

// ---------------------------------------------------------------------------------------------
// Cross-sections drawn from one public guide each (packages/diagrams/src/diagrams/guide-sections.ts).
// Each block names the guide, the place in it, and the date it was read. gallery/SOURCES.md
// repeats this with links. Where guides disagree, the picture follows the one it names.

/**
 * New Hampshire Department of Environmental Services, Soak Up the Rain NH, "Dry Well" guide
 * (read 2026-12-16): washed stone 1/2 to 1 1/2 in; "typically three feet deep", typical well
 * 3 ft x 3 ft x 3 ft; line the sides with non-woven fabric and fold a flap over the stone;
 * buried wells get six inches of planting soil; soil must infiltrate at least 1/2 in per hour.
 * https://www.soaknh.des.nh.gov/sites/g/files/ehbemt741/files/documents/dry-well.pdf
 */
export const DRY_WELL_SPECS = {
  stoneMinIn: 0.5,
  stoneMaxIn: 1.5,
  typicalDepthFt: 3,
  typicalSideFt: 3,
  soilCoverIn: 6,
  openTopStoneBelowSurfaceIn: 3,
  minInfiltrationInPerHr: 0.5,
} as const;

/**
 * Iowa Administrative Code 567—69.9(455B), subrules 69.9(1), 69.9(3) and 69.9(4) (effective
 * 3/18/09; read 2026-12-16): trench bottom 24 to 36 in wide; no deeper than 36 in, 18 to 24 in
 * recommended; at least 6 in of soil over the laterals; at least 6 in of washed gravel below the
 * pipe and enough to cover it; gravel passes a 2 1/2 in screen and is retained on a 3/4 in
 * screen; pipe at least 4 in inside; a barrier separates gravel from backfill; at least 36 in
 * from trench bottom to groundwater, rock or another confining layer.
 * https://www.legis.iowa.gov/docs/iac/rule/567.69.9.pdf
 */
export const SEPTIC_TRENCH_SPECS = {
  trenchWidthMinIn: 24,
  trenchWidthMaxIn: 36,
  trenchDepthMaxIn: 36,
  trenchDepthRecommendedMinIn: 18,
  trenchDepthRecommendedMaxIn: 24,
  soilCoverMinIn: 6,
  gravelUnderPipeMinIn: 6,
  gravelMinIn: 0.75,
  gravelMaxIn: 2.5,
  pipeMinIn: 4,
  separationMinIn: 36,
} as const;

/**
 * Stark County Engineer (Ohio), Driveway / Culvert / Ditch Enclosure Permit, Standard
 * Specifications item 5 and the Driveway Culvert Bedding Detail, revised January 8, 2026
 * (read 2026-12-16): pipe at least 12 in across and 30 ft long; at least 6 in of bedding and at
 * least 12 in of cover, both of #57 crushed limestone or #304 limestone. Concrete or metal pipe
 * may have 6 in of cover when the engineer allows it.
 * https://www.rpc.starkcountyohio.gov/Engineer/Resources/Fees%20and%20Forms/SCE_Drive-Culvert-Ditch%20Enclosure%20Permit.pdf
 */
export const DRIVEWAY_CULVERT_SPECS = {
  pipeMinDiameterIn: 12,
  pipeMinLengthFt: 30,
  beddingMinIn: 6,
  coverMinIn: 12,
  coverMinRigidPipeIn: 6,
} as const;

/**
 * Ohio EPA, Rainwater and Land Development, Chapter 5.2 Construction Entrance Stabilization,
 * practice specification (May 2025; read 2026-12-16): ODOT No. 2 stone (1.5 to 2.5 in);
 * geotextile over the entire subgrade; at least 70 ft long (30 ft on an individual residence
 * lot under 1 acre); at least 12 ft wide; stone at least 6 in thick, 10 in recommended for
 * heavy use.
 * https://dam.assets.ohio.gov/image/upload/epa.ohio.gov/Portals/35/storm/technical_assistance/5.2_Constrution_Entr__Stab.pdf
 */
export const CONSTRUCTION_ENTRANCE_SPECS = {
  stoneMinIn: 1.5,
  stoneMaxIn: 2.5,
  thicknessMinIn: 6,
  thicknessHeavyUseIn: 10,
  lengthMinFt: 70,
  lengthMinHomeLotFt: 30,
  widthMinFt: 12,
} as const;

/**
 * Penn State Extension, "Heavy Use Area Pads for Cattle" (article ART-6282; read 2026-12-16):
 * non-woven geotextile; 6 to 8 in of coarse crushed stone (8 in where equipment drives); at
 * least 2 in of fine crushed stone on top, crowned; pad 12 ft past the feeder.
 * https://extension.psu.edu/heavy-use-area-pads-for-cattle
 * University of Kentucky Cooperative Extension AEN-79, "Using Geotextiles for Feeding and
 * Traffic Surfaces" (1997), Figure 1: 4 to 6 in of No. 4 crushed limestone under 2 to 3 in of
 * fine cover. Named in the caption as a second reading.
 */
export const LIVESTOCK_PAD_SPECS = {
  coarseMinIn: 6,
  coarseMaxIn: 8,
  fineMinIn: 2,
  padPastFeederFt: 12,
  kyCoarseMinIn: 4,
  kyCoarseMaxIn: 6,
  kyFineMinIn: 2,
  kyFineMaxIn: 3,
} as const;

/**
 * Vermont Agency of Transportation, Vermont Better Roads Manual (2024), ditch sections and
 * Figure 13 (read 2026-12-16): vegetation under 5% ditch slope; stone at 8% and steeper; 12 in
 * minus stone (longest dimension 1 to 12 in, at least 50% by volume 4 in or more in its
 * smallest dimension); at least 2 ft from the stone in the ditch bottom to the road shoulder.
 * https://vtrans.vermont.gov/sites/aot/files/Better%20Roads%20Manual%20Final%202024.pdf
 */
export const STONE_LINED_DITCH_SPECS = {
  grassBelowSlopePct: 5,
  stoneAtSlopePct: 8,
  stoneMaxIn: 12,
  stoneMinIn: 1,
  halfAtLeastIn: 4,
  depthBelowShoulderMinFt: 2,
} as const;
