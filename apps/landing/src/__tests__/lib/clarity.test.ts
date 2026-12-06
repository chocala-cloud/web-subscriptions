import Clarity from '@microsoft/clarity';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { sendConsent, startClarity } from '@/lib/clarity';

vi.mock('@microsoft/clarity', () => ({ default: { init: vi.fn(), consentV2: vi.fn() } }));

describe('clarity', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('starts the given project', () => {
    startClarity('abc123');

    expect(Clarity.init).toHaveBeenCalledWith('abc123');
  });

  it.each(['granted', 'denied'] as const)('passes on %s for analytics storage only', (choice) => {
    sendConsent(choice);

    expect(Clarity.consentV2).toHaveBeenCalledWith({
      ad_Storage: 'denied',
      analytics_Storage: choice,
    });
  });
});
