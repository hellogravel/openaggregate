/**
 * Central sitewide diagram registry & self-contained HTML figure renderer.
 * Supports static named diagrams plus parametric IDs:
 * - `driveway-cross-section`
 * - `driveway-stone-scale`
 * - `stone-size-ladder`
 * - `stone-compare:4:57` (any 2-4 clean-stone sizes: 4, 57, 67, 8)
 * - `material-card:57` (any of the 12 catalog scale materials)
 * - `french-drain`
 * - `paver-base`
 * - `retaining-wall`
 * - `truck-access`
 * - `volume-scale`
 * - `dry-well`, `septic-trench`, `driveway-culvert`, `construction-entrance`, `livestock-pad`,
 *   `stone-lined-ditch` (one public guide each; see diagrams/guide-sections.ts)
 */

import type { Locale } from './locale';
import { buildDrivewayCrossSectionDiagram, type RenderedDiagramPanel } from './diagrams/driveway-cross-section';
import {
  buildDrivewayStoneScaleDiagram,
  type CalibratedDrivewayPhotos,
  type StoneScaleCardResult,
} from './diagrams/driveway-stone-scale';
import { buildFrenchDrainDiagram } from './diagrams/french-drain';
import { buildGuideSectionDiagram, isGuideSectionId } from './diagrams/guide-sections';
import {
  buildMaterialScaleCard,
  buildStoneSizeLadderDiagram,
  type MaterialScaleCardOutput,
} from './diagrams/material-scale-card';
import { buildPaverBaseDiagram } from './diagrams/paver-base';
import { buildRetainingWallDiagram } from './diagrams/retaining-wall';
import { buildTruckAccessDiagram } from './diagrams/truck-access';
import { buildVolumeScaleDiagram } from './diagrams/volume-scale';
import { getDiagramLabels } from './i18n';
import { escapeSvgText } from './scale';
import type { CatalogScaleMaterialId, CleanStoneGrade } from './specs';

export const STATIC_DIAGRAM_IDS = [
  'driveway-cross-section',
  'driveway-stone-scale',
  'stone-size-ladder',
  'french-drain',
  'paver-base',
  'retaining-wall',
  'truck-access',
  'volume-scale',
  'dry-well',
  'septic-trench',
  'driveway-culvert',
  'construction-entrance',
  'livestock-pad',
  'stone-lined-ditch',
] as const;

export type StaticDiagramId = (typeof STATIC_DIAGRAM_IDS)[number];

export interface ResolvedDiagramFigure {
  readonly id: string;
  readonly locale: Locale;
  readonly title: string;
  readonly ariaLabel: string;
  readonly caption: string;
  readonly columns: 1 | 2 | 3;
  readonly variant: 'field-guide' | 'scale-overlay';
  readonly panels?: readonly RenderedDiagramPanel[];
  readonly cards?: readonly (StoneScaleCardResult | MaterialScaleCardOutput)[];
}

const VALID_CLEAN_GRADES = new Set<string>(['4', '57', '67', '8']);
const VALID_CATALOG_MATERIALS = new Set<string>([
  '4',
  '57',
  '67',
  '8',
  'road-base',
  'pea-gravel',
  'river-rock',
  'crushed-concrete',
  'decomposed-granite',
  'washed-sand',
  'topsoil',
  'mulch',
]);

export interface ResolveDiagramOptions {
  readonly idPrefix?: string;
  readonly photos?: CalibratedDrivewayPhotos;
}

/**
 * Resolves any static or parametric diagram ID into its complete structured SVG payload,
 * or returns null when the ID is unrecognized.
 */
export function resolveDiagram(
  diagramId: string,
  locale: Locale = 'en',
  opts: ResolveDiagramOptions = {},
): ResolvedDiagramFigure | null {
  const cleanId = diagramId.trim();
  const prefix = opts.idPrefix ?? `oa-diag-${cleanId.replace(/[^a-z0-9-]/gi, '-')}`;

  if (cleanId === 'driveway-cross-section') {
    const d = buildDrivewayCrossSectionDiagram(locale, prefix);
    return {
      id: cleanId,
      locale,
      title: d.title,
      ariaLabel: d.ariaLabel,
      caption: d.caption,
      columns: 2,
      variant: 'field-guide',
      panels: d.panels,
    };
  }

  if (cleanId === 'driveway-stone-scale') {
    const d = buildDrivewayStoneScaleDiagram(locale, { idPrefix: prefix, photos: opts.photos });
    return {
      id: cleanId,
      locale,
      title: d.title,
      ariaLabel: d.ariaLabel,
      caption: d.caption,
      columns: 3,
      variant: 'scale-overlay',
      cards: d.cards,
    };
  }

  if (cleanId === 'stone-size-ladder') {
    const d = buildStoneSizeLadderDiagram(locale, { idPrefix: prefix });
    return {
      id: cleanId,
      locale,
      title: d.title,
      ariaLabel: d.ariaLabel,
      caption: d.caption,
      columns: d.columns,
      variant: 'scale-overlay',
      cards: d.cards,
    };
  }

  if (cleanId.startsWith('stone-compare:')) {
    const grades = cleanId
      .slice('stone-compare:'.length)
      .split(':')
      .filter((g): g is CleanStoneGrade => VALID_CLEAN_GRADES.has(g));
    if (grades.length < 2 || grades.length > 4) return null;
    const d = buildStoneSizeLadderDiagram(locale, { idPrefix: prefix, grades });
    return {
      id: cleanId,
      locale,
      title: d.title,
      ariaLabel: d.ariaLabel,
      caption: d.caption,
      columns: d.columns,
      variant: 'scale-overlay',
      cards: d.cards,
    };
  }

  if (cleanId.startsWith('material-card:')) {
    const mat = cleanId.slice('material-card:'.length);
    if (!VALID_CATALOG_MATERIALS.has(mat)) return null;
    const card = buildMaterialScaleCard(mat as CatalogScaleMaterialId, locale, { idPrefix: prefix });
    const ladderLabels = getDiagramLabels(locale).stoneSizeLadder;
    return {
      id: cleanId,
      locale,
      title: card.title,
      ariaLabel: card.ariaLabel,
      caption: ladderLabels.captionVector,
      columns: 1,
      variant: 'scale-overlay',
      cards: [card],
    };
  }

  if (cleanId === 'french-drain') {
    const d = buildFrenchDrainDiagram(locale, prefix);
    return {
      id: cleanId,
      locale,
      title: d.title,
      ariaLabel: d.ariaLabel,
      caption: d.caption,
      columns: 2,
      variant: 'field-guide',
      panels: d.panels,
    };
  }

  if (cleanId === 'paver-base') {
    const d = buildPaverBaseDiagram(locale, prefix);
    return {
      id: cleanId,
      locale,
      title: d.title,
      ariaLabel: d.ariaLabel,
      caption: d.caption,
      columns: 2,
      variant: 'field-guide',
      panels: d.panels,
    };
  }

  if (cleanId === 'retaining-wall') {
    const d = buildRetainingWallDiagram(locale, prefix);
    return {
      id: cleanId,
      locale,
      title: d.title,
      ariaLabel: d.ariaLabel,
      caption: d.caption,
      columns: 1,
      variant: 'field-guide',
      panels: [d.panel],
    };
  }

  if (cleanId === 'truck-access') {
    const d = buildTruckAccessDiagram(locale, prefix);
    return {
      id: cleanId,
      locale,
      title: d.title,
      ariaLabel: d.ariaLabel,
      caption: d.caption,
      columns: 2,
      variant: 'field-guide',
      panels: d.panels,
    };
  }

  if (cleanId === 'volume-scale') {
    const d = buildVolumeScaleDiagram(locale, prefix);
    return {
      id: cleanId,
      locale,
      title: d.title,
      ariaLabel: d.ariaLabel,
      caption: d.caption,
      columns: 2,
      variant: 'field-guide',
      panels: d.panels,
    };
  }

  if (isGuideSectionId(cleanId)) {
    const d = buildGuideSectionDiagram(cleanId, locale, prefix);
    return {
      id: cleanId,
      locale,
      title: d.title,
      ariaLabel: d.ariaLabel,
      caption: d.caption,
      columns: 1,
      variant: 'field-guide',
      panels: [d.panel],
    };
  }

  return null;
}

/**
 * Emits a complete, self-contained `<figure class="oa-diagram-figure">` HTML string
 * suitable for Markdown rehype injection into CONTENT_KV guide HTML.
 */
export function renderDiagramFigureHtml(
  diagramId: string,
  locale: Locale = 'en',
  opts: ResolveDiagramOptions = {},
): string | null {
  const resolved = resolveDiagram(diagramId, locale, opts);
  if (!resolved) return null;

  const innerHtml = resolved.variant === 'field-guide' && resolved.panels
    ? resolved.panels
        .map(
          (panel) =>
            `<div class="flex flex-col overflow-hidden rounded-lg border border-rule bg-white${resolved.columns === 1 ? ' mx-auto w-full max-w-[540px]' : ''}" data-diagram-panel="${escapeSvgText(panel.id)}">`
            + '<div class="border-b border-rule bg-white px-3.5 py-2.5 text-left">'
            + `<p class="font-mono text-xs font-semibold uppercase tracking-wide text-inkSoft">${escapeSvgText(panel.eyebrow)}</p>`
            + `<p class="mt-0.5 font-display text-base font-bold leading-snug text-ink">${escapeSvgText(panel.heading)}</p>`
            + '</div>'
            + `<div class="bg-paper">${panel.svg}</div>`
            + `<p class="mt-auto border-t border-rule bg-white px-3.5 py-2.5 text-left font-body text-sm leading-snug text-inkSoft">${escapeSvgText(panel.footerNote)}</p>`
            + '</div>',
        )
        .join('')
    : (resolved.cards ?? [])
        .map(
          (card) =>
            `<div class="overflow-hidden rounded-lg bg-ink${resolved.columns === 1 ? ' mx-auto w-full max-w-[320px]' : ''}" data-diagram-panel="${escapeSvgText(card.id)}">${card.svg}</div>`,
        )
        .join('');

  return [
    `<figure class="oa-diagram-figure not-prose my-8 rounded-xl border border-rule bg-paper p-4 sm:p-5" data-diagram-figure data-diagram-id="${escapeSvgText(resolved.id)}" data-columns="${resolved.columns}" data-locale="${locale}" aria-label="${escapeSvgText(resolved.ariaLabel)}">`,
    '<div class="mb-4 text-left">',
    `<h3 class="font-display text-lg font-bold leading-snug tracking-tight text-ink sm:text-xl">${escapeSvgText(resolved.title)}</h3>`,
    '</div>',
    `<div class="oa-diagram-grid oa-diagram-grid--cols-${resolved.columns}">${innerHtml}</div>`,
    `<figcaption class="mt-3.5 border-t border-rule pt-2.5 text-left font-body text-sm leading-snug text-inkSoft">${escapeSvgText(resolved.caption)}</figcaption>`,
    '</figure>',
  ].join('');
}
