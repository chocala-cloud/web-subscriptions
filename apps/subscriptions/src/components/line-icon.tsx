import { Box, type BoxProps } from '@repo/ui';

const PATHS = {
  check: ['M20 6 9 17l-5-5'],
  briefcase: [
    'M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16',
    'M4 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z',
  ],
  trophy: [
    'M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 15v3l-2 2M14 15v3l2 2M18 2H6v7a6 6 0 0 0 12 0V2Z',
  ],
  graduationCap: ['M22 10 12 5 2 10l10 5 10-5Z', 'M6 12v5c3 3 9 3 12 0v-5'],
  heart: [
    'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z',
  ],
  users: [
    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2',
    'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
    'M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  ],
  info: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z', 'M12 16v-4M12 8h.01'],
  lock: [
    'M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z',
    'M7 11V7a5 5 0 0 1 10 0v4',
  ],
} as const;

export type LineIconName = keyof typeof PATHS;

export interface LineIconProps extends Omit<BoxProps, 'children'> {
  name: LineIconName;
  size?: number;
  strokeWidth?: number;
}

// Decorative stroke icons of the design; the color comes from the box, through currentColor
export function LineIcon({ name, size = 16, strokeWidth = 1.8, ...props }: LineIconProps) {
  return (
    <Box as="span" display="inline-flex" flexShrink={0} aria-hidden {...props}>
      <svg
        aria-hidden="true"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {PATHS[name].map((path) => (
          <path key={path} d={path} />
        ))}
      </svg>
    </Box>
  );
}
