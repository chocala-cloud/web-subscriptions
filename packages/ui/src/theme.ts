// Server-safe entry (no 'use client'): importable from Server Components and config
export { type BaseTheme as Theme, baseTheme as theme, themeConfig } from './theme/base-theme';
export {
  availableTenants,
  getTenantTheme,
  type TenantId,
  type TenantThemeConfig,
  tenantThemes,
} from './theme/tenant-themes';
