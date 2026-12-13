import { describe, expect, it } from 'vitest';
import { read, sources } from './source-graph';

const LAYOUT = 'app/layout.tsx';

// Clarity measures behaviour, never people (D1): every text masked, no person in a URL
describe('architecture: analytics', () => {
  it('masks every text of the app for Clarity, in the root layout (D4)', () => {
    expect(read(LAYOUT)).toContain('<body data-clarity-mask="True">');
  });

  it('mounts the shared consent banner once, in the root layout', () => {
    expect(sources.filter((file) => read(file).includes('<AnalyticsConsent'))).toEqual([LAYOUT]);
    expect(read(LAYOUT)).toContain("import { AnalyticsConsent } from '@repo/analytics';");
  });

  it('has no dynamic route segment that could put an id or a name in a recorded URL', () => {
    expect(sources.filter((file) => file.startsWith('app/') && /\[/.test(file))).toEqual([]);
  });
});
