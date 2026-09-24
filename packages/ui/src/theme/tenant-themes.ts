import { createSystem, defaultConfig, type defineConfig, mergeConfigs } from '@chakra-ui/react';
import { type BaseTheme, baseTheme, themeConfig } from './base-theme';

export type TenantThemeConfig = ReturnType<typeof defineConfig>;

const tenantOverrides: Record<string, TenantThemeConfig> = {};

const createTenantTheme = (overrides: TenantThemeConfig): BaseTheme =>
  createSystem(defaultConfig, mergeConfigs(themeConfig, overrides));

export const tenantThemes: Record<string, BaseTheme> = Object.fromEntries(
  Object.entries(tenantOverrides).map(([id, overrides]) => [id, createTenantTheme(overrides)])
);

export type TenantId = string;

export const getTenantTheme = (tenantId?: TenantId | null): BaseTheme =>
  (tenantId && tenantThemes[tenantId]) || baseTheme;

export const availableTenants: TenantId[] = Object.keys(tenantThemes);
