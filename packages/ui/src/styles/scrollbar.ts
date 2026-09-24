import type { SystemStyleObject } from '@chakra-ui/react';

export const scrollbarStyles: SystemStyleObject = {
  '&::-webkit-scrollbar': {
    width: '4px',
  },
  '&::-webkit-scrollbar-track': {
    background: 'transparent',
  },
  '&::-webkit-scrollbar-thumb': {
    background: 'var(--chakra-colors-scrollbar-default)',
    borderRadius: '99px',
    transition: 'background 0.2s ease',
  },
  '&:hover::-webkit-scrollbar-thumb': {
    background: 'var(--chakra-colors-scrollbar-hover)',
  },
  '&::-webkit-scrollbar-thumb:hover': {
    background: 'var(--chakra-colors-scrollbar-hover)',
  },
  '&::-webkit-scrollbar-thumb:active': {
    background: 'var(--chakra-colors-scrollbar-hover)',
  },
  scrollbarWidth: 'thin',
  scrollbarColor: 'var(--chakra-colors-scrollbar-default) transparent',
};
