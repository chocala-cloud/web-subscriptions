import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Button } from '../button';

const meta: Meta<typeof Button> = {
  title: 'Components/Button',
  component: Button,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    colorPalette: {
      control: 'select',
      options: ['blue', 'red', 'green', 'gray', 'purple', 'pink'],
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
    },
    variant: {
      control: 'select',
      options: ['solid', 'outline', 'ghost', 'plain'],
    },
  },
  args: {
    onClick: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    children: 'Primary Button',
    colorPalette: 'blue',
  },
};

export const Secondary: Story = {
  args: {
    children: 'Secondary Button',
    colorPalette: 'gray',
    variant: 'outline',
  },
};

export const Large: Story = {
  args: {
    children: 'Large Button',
    size: 'lg',
    colorPalette: 'blue',
  },
};

export const Small: Story = {
  args: {
    children: 'Small Button',
    size: 'sm',
    colorPalette: 'blue',
  },
};

export const Disabled: Story = {
  args: {
    children: 'Disabled Button',
    disabled: true,
    colorPalette: 'blue',
  },
};

export const Ghost: Story = {
  args: {
    children: 'Ghost Button',
    variant: 'ghost',
    colorPalette: 'blue',
  },
};

export const Outline: Story = {
  args: {
    children: 'Outline Button',
    variant: 'outline',
    colorPalette: 'blue',
  },
};

export const WithIcon: Story = {
  args: {
    children: '🚀 Launch',
    colorPalette: 'purple',
  },
};

export const Loading: Story = {
  args: {
    children: 'Loading...',
    colorPalette: 'blue',
  },
};

export const FullWidth: Story = {
  parameters: {
    layout: 'padded',
  },
  args: {
    children: 'Full Width Button',
    width: 'full',
    colorPalette: 'blue',
  },
};
