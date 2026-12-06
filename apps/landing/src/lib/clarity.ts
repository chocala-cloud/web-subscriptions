import Clarity from '@microsoft/clarity';
import type { ConsentChoice } from './consent';

export function startClarity(projectId: string): void {
  Clarity.init(projectId);
}

// Call after startClarity: before it, window.clarity does not exist. No ads here, so never ad storage
export function sendConsent(choice: ConsentChoice): void {
  Clarity.consentV2({ ad_Storage: 'denied', analytics_Storage: choice });
}
