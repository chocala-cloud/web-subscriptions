import { getDictionary } from '@/i18n/dictionaries';
import { OG_SIZE, renderOgImage } from '@/lib/brand-image';

export const alt = getDictionary('es').meta.title;
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return renderOgImage('es');
}
