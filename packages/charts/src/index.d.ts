export declare const CREDIT: string;
export declare const BAND_COLORS: readonly string[];

export interface Sieve {
  id: string;
  label: string;
  opening_in?: number;
  opening_mm?: number;
}

export interface BandRow {
  sieve: string;
  min?: number;
  max?: number;
}

export interface Band {
  label: string;
  rows: readonly BandRow[];
  key?: string;
  source?: string;
  sourceUrl?: string;
}

export interface ChartOptions {
  title?: string;
  subtitle?: string;
  locale?: 'en' | 'es';
  width?: number;
  showSources?: boolean;
  credit?: string;
  idPrefix?: string;
}

export interface Source {
  id: string;
  publisher?: string;
  url?: string;
  [k: string]: unknown;
}

export declare function escapeXml(s: unknown): string;
export declare function openingMm(sieve: Sieve | undefined): number | undefined;
export declare function bandsFromRecord(
  record: unknown,
  opts?: { specs?: readonly string[]; sources?: readonly Source[] | Map<string, Source> },
): Band[];
export declare function gradationChart(input: ChartOptions & { sieves: readonly Sieve[]; bands: readonly Band[] }): string;
export declare function gradationChartForRecord(
  record: unknown,
  sieves: readonly Sieve[],
  opts?: ChartOptions & { specs?: readonly string[]; sources?: readonly Source[] | Map<string, Source> },
): string;
