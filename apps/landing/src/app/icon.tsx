import { renderIcon } from '@/lib/brand-image';

// Google shows it next to the result: square, larger than 48 px
export const size = { width: 96, height: 96 };
export const contentType = 'image/png';

export default function Icon() {
  return renderIcon(size.width);
}
