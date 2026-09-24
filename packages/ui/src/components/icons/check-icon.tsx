'use client';

export interface CheckIconProps {
  color?: string;
  size?: number;
}

export function CheckIcon({ color = '#16a34a', size = 11 }: CheckIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 11 11"
      fill="none"
      style={{ flexShrink: 0 }}
      role="img"
      aria-label="Requirement met"
    >
      <path
        d="M2 5.5L4.5 8L9 3.5"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
