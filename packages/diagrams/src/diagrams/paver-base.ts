/**
 * Production Diagram: Paver Base Cross-Section (Patio/Walkway vs. Driveway)
 * Built directly on the reusable isometric layer-stack generator.
 * Grounded in src/content/guides/best-crushed-stone-size-for-pavers-complete-selection-guide.md:
 * 4"–6" compacted 3/4" crushed base (2" lifts) + 1" washed bedding sand for foot traffic;
 * 6"–8" heavy base for vehicle driveways.
 */

import type { Locale } from '../locale';
import { getDiagramLabels } from '../i18n';
import { PAVER_BASE_SPECS } from '../specs';
import type { RenderedDiagramPanel } from './driveway-cross-section';
import {
  LAYER_STACK_VIEWBOX_HEIGHT,
  LAYER_STACK_VIEWBOX_WIDTH,
  buildIsometricLayerStackSvg,
} from './layer-stack';

export interface PaverBaseDiagramResult {
  readonly locale: Locale;
  readonly title: string;
  readonly ariaLabel: string;
  readonly caption: string;
  readonly specs: typeof PAVER_BASE_SPECS;
  readonly panels: readonly [RenderedDiagramPanel, RenderedDiagramPanel];
}

export function buildPaverBaseDiagram(
  locale: Locale = 'en',
  idPrefix = 'oa-paver-base',
): PaverBaseDiagramResult {
  const copy = getDiagramLabels(locale).paverBase;

  const patioSvg = buildIsometricLayerStackSvg({
    id: `${idPrefix}-patio`,
    locale,
    ariaLabel: copy.patioPanel.ariaLabel,
    showGrassVerge: true,
    surfaceProp: 'work-boots',
    seedBase: 310,
    layers: [
      { id: 'subgrade', material: 'subgrade-soil', thicknessZ: 24, label: copy.patioPanel.subgrade, labelY: 250 },
      { id: 'crushed-base', material: 'road-base', thicknessZ: 40, label: copy.patioPanel.crushedBase, dotAccent: 'accent', labelY: 214 },
      { id: 'bedding-sand', material: 'washed-sand', thicknessZ: 12, label: copy.patioPanel.beddingSand, labelY: 94 },
      { id: 'pavers', material: 'pavers', thicknessZ: 16, label: copy.patioPanel.pavers, dotAccent: 'accent', labelY: 54 },
    ],
    bracket: {
      fromLayerIndex: 1,
      toLayerIndex: 1,
      label: copy.patioPanel.depthBadge,
      subLabel: copy.patioPanel.depthSub,
    },
  });

  const drivewaySvg = buildIsometricLayerStackSvg({
    id: `${idPrefix}-driveway`,
    locale,
    ariaLabel: copy.drivewayPanel.ariaLabel,
    showGrassVerge: true,
    showCarTire: true,
    seedBase: 320,
    layers: [
      { id: 'subgrade', material: 'subgrade-soil', thicknessZ: 20, label: copy.drivewayPanel.subgrade, labelY: 274 },
      { id: 'fabric', material: 'geotextile-fabric', thicknessZ: 5, label: copy.drivewayPanel.fabric, dotAccent: 'blue', labelY: 242 },
      { id: 'heavy-base', material: 'road-base', thicknessZ: 50, label: copy.drivewayPanel.heavyBase, dotAccent: 'accent', labelY: 210 },
      { id: 'bedding-sand', material: 'washed-sand', thicknessZ: 11, label: copy.drivewayPanel.beddingSand, labelY: 88 },
      { id: 'pavers', material: 'pavers', thicknessZ: 16, label: copy.drivewayPanel.pavers, dotAccent: 'accent', labelY: 50 },
    ],
    bracket: {
      fromLayerIndex: 2,
      toLayerIndex: 2,
      label: copy.drivewayPanel.depthBadge,
      subLabel: copy.drivewayPanel.depthSub,
    },
  });

  return {
    locale,
    title: copy.figureTitle,
    ariaLabel: copy.figureAriaLabel,
    caption: copy.caption,
    specs: PAVER_BASE_SPECS,
    panels: [
      {
        id: `${idPrefix}-patio`,
        eyebrow: copy.patioPanel.eyebrow,
        heading: copy.patioPanel.heading,
        footerNote: copy.patioPanel.footerNote,
        ariaLabel: copy.patioPanel.ariaLabel,
        svg: patioSvg,
        viewBoxWidth: LAYER_STACK_VIEWBOX_WIDTH,
        viewBoxHeight: LAYER_STACK_VIEWBOX_HEIGHT,
      },
      {
        id: `${idPrefix}-driveway`,
        eyebrow: copy.drivewayPanel.eyebrow,
        heading: copy.drivewayPanel.heading,
        footerNote: copy.drivewayPanel.footerNote,
        ariaLabel: copy.drivewayPanel.ariaLabel,
        svg: drivewaySvg,
        viewBoxWidth: LAYER_STACK_VIEWBOX_WIDTH,
        viewBoxHeight: LAYER_STACK_VIEWBOX_HEIGHT,
      },
    ],
  };
}
