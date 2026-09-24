import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../button';
import { Card } from '../card';

const meta: Meta<typeof Card> = {
  title: 'Components/Card',
  component: Card,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    p: {
      control: 'select',
      options: [2, 4, 6, 8],
      description: 'Padding',
    },
    borderRadius: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <>
        <h2>Card Title</h2>
        <p>This is a simple card component with some content.</p>
      </>
    ),
  },
};

export const WithPadding: Story = {
  args: {
    p: 8,
    children: (
      <>
        <h2>Large Padding Card</h2>
        <p>This card has larger padding.</p>
      </>
    ),
  },
};

export const WithButton: Story = {
  args: {
    children: (
      <>
        <h2>Interactive Card</h2>
        <p>This card contains interactive elements.</p>
        <Button colorPalette="blue" marginTop={4}>
          Action
        </Button>
      </>
    ),
  },
};

export const WithBackgroundColor: Story = {
  args: {
    bg: 'blue.50',
    children: (
      <>
        <h2>Colored Card</h2>
        <p>This card has a custom background color.</p>
      </>
    ),
  },
};

export const WithShadow: Story = {
  args: {
    boxShadow: 'lg',
    children: (
      <>
        <h2>Card with Shadow</h2>
        <p>This card has a shadow effect.</p>
      </>
    ),
  },
};

export const ComplexCard: Story = {
  args: {
    maxW: 'md',
    children: (
      <>
        <div style={{ marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            Product Card
          </h2>
          <p style={{ color: '#718096' }}>Premium Subscription</p>
        </div>
        <p style={{ marginBottom: '1rem' }}>
          Get access to all premium features including advanced analytics, priority support, and
          custom integrations.
        </p>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button colorPalette="blue">Subscribe</Button>
          <Button variant="outline">Learn More</Button>
        </div>
      </>
    ),
  },
};

export const ListCard: Story = {
  args: {
    children: (
      <>
        <h3 style={{ marginBottom: '1rem', fontWeight: 'bold' }}>Features</h3>
        <ul style={{ listStyle: 'inside', paddingLeft: '1rem' }}>
          <li>Unlimited storage</li>
          <li>Advanced analytics</li>
          <li>24/7 support</li>
          <li>Custom integrations</li>
        </ul>
      </>
    ),
  },
};
