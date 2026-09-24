import type { Preview } from '@storybook/react-vite';
import { UIProvider } from '../src/providers/ui-provider';

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      test: 'error',
    },
  },
  decorators: [
    (Story) => (
      <UIProvider>
        <Story />
      </UIProvider>
    ),
  ],
  tags: ['autodocs'],
};

export default preview;
