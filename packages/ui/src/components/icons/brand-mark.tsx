import { BRAND_MARK } from '../../brand/brand-mark-paths';

export interface BrandMarkProps {
  size?: number;
  title?: string;
}

export function BrandMark({ size = 32, title }: BrandMarkProps) {
  return (
    <svg
      width={Math.round((size * BRAND_MARK.width) / BRAND_MARK.height)}
      height={size}
      viewBox={`0 0 ${BRAND_MARK.width} ${BRAND_MARK.height}`}
      style={{ flexShrink: 0 }}
      role="img"
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path fill="currentColor" fillRule="evenodd" d={BRAND_MARK.path} />
    </svg>
  );
}
