/**
 * Material gradations and build specifications used by the diagrams.
 * Every number here must have a public source; gallery/SOURCES.md lists them with status.
 * - No. 57: Kentucky Transportation Cabinet Standard Specifications (2026), Section 805,
 *   "Gradation - Size No. 57", p. 805-10.
 * - Nos. 4, 67 and 8: Connecticut DOT Form 819 (with January 2026 supplements), Table M.01.02-2.
 * - Dense-graded base: KYTC Section 805 Dense Graded Aggregate (DGA), p. 805-14.
 * - Driveway depths and crown: South Dakota LTAP, Gravel Roads: Maintenance and Design Manual.
 * Pea gravel, river rock, crushed concrete and decomposed granite are trade products with no
 * state size table yet; their ranges are illustrative and flagged in SOURCES.md.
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
  readonly standard: 'AASHTO M 43' | 'Quarry Blend' | 'Natural Screened' | 'Recycled Crushed';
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

export const STONE_SPECS: Readonly<Record<StoneGradationSpec['id'], StoneGradationSpec>> = {
  '4': {
    id: '4',
    standard: 'AASHTO M 43',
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
    standard: 'AASHTO M 43',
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
    standard: 'AASHTO M 43',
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
    standard: 'AASHTO M 43',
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
    standard: 'Quarry Blend',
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
    standard: 'Natural Screened',
    shape: 'rounded-smooth',
    nominalMinIn: 0.1875,
    nominalMaxIn: 0.375,
    maxPassIn: 0.5,
    typicalMinIn: 0.22,
    typicalMaxIn: 0.375,
    hasFines: false,
    sieveLimits: [
      { sieveLabel: '1/2 in', openingIn: 0.5, openingMm: 12.5, minPercent: 100, maxPercent: 100 },
      { sieveLabel: '3/8 in', openingIn: 0.375, openingMm: 9.5, minPercent: 85, maxPercent: 100 },
      { sieveLabel: 'No. 4', openingIn: 0.1875, openingMm: 4.75, minPercent: 0, maxPercent: 15 },
    ],
  },
  'river-rock': {
    id: 'river-rock',
    standard: 'Natural Screened',
    shape: 'rounded-smooth',
    nominalMinIn: 0.75,
    nominalMaxIn: 1.5,
    maxPassIn: 2.0,
    typicalMinIn: 0.8,
    typicalMaxIn: 1.45,
    hasFines: false,
    sieveLimits: [
      { sieveLabel: '2 in', openingIn: 2.0, openingMm: 50, minPercent: 100, maxPercent: 100 },
      { sieveLabel: '1 1/2 in', openingIn: 1.5, openingMm: 37.5, minPercent: 85, maxPercent: 100 },
      { sieveLabel: '3/4 in', openingIn: 0.75, openingMm: 19, minPercent: 0, maxPercent: 15 },
    ],
  },
  'crushed-concrete': {
    id: 'crushed-concrete',
    standard: 'Recycled Crushed',
    shape: 'angular-with-fines',
    nominalMinIn: 0.0,
    nominalMaxIn: 0.75,
    maxPassIn: 1.0,
    typicalMinIn: 0.14,
    typicalMaxIn: 0.75,
    hasFines: true,
    sieveLimits: [
      { sieveLabel: '1 in', openingIn: 1.0, openingMm: 25, minPercent: 100, maxPercent: 100 },
      { sieveLabel: '3/4 in', openingIn: 0.75, openingMm: 19, minPercent: 75, maxPercent: 100 },
    ],
  },
  'decomposed-granite': {
    id: 'decomposed-granite',
    standard: 'Quarry Blend',
    shape: 'angular-with-fines',
    nominalMinIn: 0.0,
    nominalMaxIn: 0.375,
    maxPassIn: 0.5,
    typicalMinIn: 0.08,
    typicalMaxIn: 0.32,
    hasFines: true,
    sieveLimits: [
      { sieveLabel: '1/2 in', openingIn: 0.5, openingMm: 12.5, minPercent: 100, maxPercent: 100 },
      { sieveLabel: '3/8 in', openingIn: 0.375, openingMm: 9.5, minPercent: 85, maxPercent: 100 },
    ],
  },
};

export interface DrivewayBuildSpecs {
  readonly topOffMinIn: number;
  readonly topOffMaxIn: number;
  readonly calculatorDefaultIn: number;
  readonly newFirmMinIn: number;
  readonly newMediumMinIn: number;
  readonly newSoftMinIn: number;
  readonly crownSlopeInPerFt: number;
  readonly lowTruckThresholdPerDay: number;
  readonly topLayerNewIn: number;
  readonly roadBaseFirmIn: number;
  readonly roadBaseSoftIn: number;
}

/** Matches src/content/guides/best-gravel-size-for-driveway.md verbatim. */
export const DRIVEWAY_BUILD_SPECS: DrivewayBuildSpecs = {
  topOffMinIn: 2,
  topOffMaxIn: 4,
  calculatorDefaultIn: 4,
  newFirmMinIn: 4.5,
  newMediumMinIn: 5.5,
  newSoftMinIn: 6.5,
  crownSlopeInPerFt: 0.5,
  lowTruckThresholdPerDay: 5,
  topLayerNewIn: 2,
  roadBaseFirmIn: 2.5,
  roadBaseSoftIn: 4.5,
};

export interface FrenchDrainSpecs {
  readonly stoneMinIn: number;
  readonly stoneMaxIn: number;
  readonly pipeDiameterIn: number;
  readonly baseUnderPipeMinIn: number;
  readonly baseUnderPipeMaxIn: number;
  readonly gravelEachSideIn: number;
  readonly gravelAbovePipeMinIn: number;
  readonly topsoilCapIn: number;
  readonly minSlopePct: number;
  readonly dropPer100FtIn: number;
}

/** Matches src/content/guides/best-gravel-for-french-drains-complete-selection-guide.md. */
export const FRENCH_DRAIN_SPECS: FrenchDrainSpecs = {
  stoneMinIn: 0.5,
  stoneMaxIn: 1.0,
  pipeDiameterIn: 4,
  baseUnderPipeMinIn: 2,
  baseUnderPipeMaxIn: 3,
  gravelEachSideIn: 4,
  gravelAbovePipeMinIn: 8,
  topsoilCapIn: 2,
  minSlopePct: 1,
  dropPer100FtIn: 12,
};

export interface PaverBaseSpecs {
  readonly patioBaseMinIn: number;
  readonly patioBaseMaxIn: number;
  readonly drivewayBaseMinIn: number;
  readonly drivewayBaseMaxIn: number;
  readonly beddingSandIn: number;
  readonly compactionLiftMinIn: number;
  readonly compactionLiftMaxIn: number;
  readonly patioStoneIn: number;
  readonly drivewayStoneIn: number;
}

/** Matches src/content/guides/what-size-gravel-for-paver-base-complete-guide-to-rock-selection.md (CMHA PAV-TEC-002-22). */
export const PAVER_BASE_SPECS: PaverBaseSpecs = {
  patioBaseMinIn: 4,
  patioBaseMaxIn: 6,
  drivewayBaseMinIn: 6,
  drivewayBaseMaxIn: 8,
  beddingSandIn: 1,
  compactionLiftMinIn: 4,
  compactionLiftMaxIn: 6,
  patioStoneIn: 1.5,
  drivewayStoneIn: 1.5,
};

export interface RetainingWallSpecs {
  readonly shortWallBaseMinIn: number;
  readonly shortWallBaseMaxIn: number;
  readonly tallWallBaseMinIn: number;
  readonly tallWallBaseMaxIn: number;
  readonly buriedHeightPct: number;
  readonly buriedExtraIn: number;
  readonly baseRearExtensionIn: number;
  readonly compactionLiftMinIn: number;
  readonly compactionLiftMaxIn: number;
  readonly engineerThresholdFt: number;
}

/** Matches src/content/guides/best-base-for-retaining-walls-can-you-use-sand.md (NCMA / Allan Block). */
export const RETAINING_WALL_SPECS: RetainingWallSpecs = {
  shortWallBaseMinIn: 6,
  shortWallBaseMaxIn: 6,
  tallWallBaseMinIn: 6,
  tallWallBaseMaxIn: 8,
  buriedHeightPct: 10,
  buriedExtraIn: 6,
  baseRearExtensionIn: 12,
  compactionLiftMinIn: 2,
  compactionLiftMaxIn: 3,
  engineerThresholdFt: 4,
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
 * https://www.dot.state.oh.us/Divisions/ConstructionMgt/OnlineDocs/Specifications/2023_CMS_07172026_Book.pdf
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
