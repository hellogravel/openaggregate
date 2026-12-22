import { picture } from '../../lib/gallery.js';

export function illustration(project, locale = 'en') {
  if (project.slug === 'sand-set-pavers') return picture('paver-base', locale).svg;
  const folder = project.slug === 'permeable-pavers' ? 'diagrams' : 'projects';
  return '/' + folder + '/' + project.slug + (locale === 'es' ? '.es' : '') + '.svg';
}
