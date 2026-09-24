'use client';

import { ColorModeButton } from './ui/color-mode';

export interface ColorModeToggleProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  'aria-label'?: string;
}

export function ColorModeToggle({
  size = 'md',
  'aria-label': ariaLabel = 'Toggle color mode',
}: ColorModeToggleProps) {
  return <ColorModeButton size={size} aria-label={ariaLabel} />;
}
