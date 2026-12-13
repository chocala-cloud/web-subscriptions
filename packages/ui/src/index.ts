'use client';

// Chakra components need client context; server-safe theme helpers live in '@repo/ui/theme'

export {
  Box,
  type BoxProps,
  Container,
  type ContainerProps,
  Field,
  Flex,
  type FlexProps,
  Grid,
  type GridProps,
  Heading,
  type HeadingProps,
  Icon,
  IconButton,
  Image,
  type ImageProps,
  InputGroup,
  type InputGroupProps,
  Link,
  type LinkProps,
  NativeSelect,
  RadioCard,
  Stack,
  type StackProps,
  Text,
  type TextProps,
  Wrap,
} from '@chakra-ui/react';
export { Alert, type AlertProps } from './components/alert';
export { Button, type ButtonProps } from './components/button';
export {
  Card,
  CardBody,
  type CardBodyProps,
  CardFooter,
  type CardFooterProps,
  CardHeader,
  type CardHeaderProps,
  type CardProps,
} from './components/card';
export { ColorModeToggle, type ColorModeToggleProps } from './components/color-mode-toggle';
export { Header, type HeaderProps } from './components/header';
export {
  BrandMark,
  type BrandMarkProps,
  CheckIcon,
  type CheckIconProps,
} from './components/icons';
export { Input, type InputProps } from './components/input';
export {
  HStack,
  type HStackProps,
  PageContainer,
  type PageContainerProps,
  ResponsiveGrid,
  type ResponsiveGridProps,
  Section,
  type SectionProps,
  VStack,
  type VStackProps,
} from './components/layout';
export { ScrollableBox, type ScrollableBoxProps } from './components/scrollable-box';
export {
  type ColorMode,
  type UseColorModeReturn,
  useColorMode,
  useColorModeValue,
} from './components/ui/color-mode';
export { Tooltip, type TooltipProps } from './components/ui/tooltip';
export { ColorModeProvider, type ColorModeProviderProps } from './providers/color-mode-provider';
export { UIProvider, type UIProviderProps } from './providers/ui-provider';
export { scrollbarStyles } from './styles/scrollbar';
export { type BaseTheme, baseTheme, themeConfig } from './theme/base-theme';
export {
  availableTenants,
  getTenantTheme,
  type TenantId,
  type TenantThemeConfig,
  tenantThemes,
} from './theme/tenant-themes';
export {
  closeAllToasts,
  closeToast,
  showErrorToast,
  showInfoToast,
  showLoadingToast,
  showSuccessToast,
  showWarningToast,
  type ToastOptions,
  toaster,
} from './utils/toast';
