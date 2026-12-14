/** iPhone/iPad have no install prompt: tell Safari users how to add the app to the home screen. */
export const IOS_HINT_DISMISS_KEY = 'et-ios-install-hint-dismissed';

export interface InstallHintInput {
  userAgent: string;
  standalone: boolean;
  dismissed: boolean;
  platform?: string;
  maxTouchPoints?: number;
}

export function isIosDevice({ userAgent, platform, maxTouchPoints }: Pick<InstallHintInput, 'userAgent' | 'platform' | 'maxTouchPoints'>): boolean {
  if (/iPhone|iPad|iPod/i.test(userAgent)) return true;
  // iPadOS 13+ reports itself as a Mac, but a Mac has no touch screen.
  return platform === 'MacIntel' && (maxTouchPoints ?? 0) > 1;
}

export function shouldShowIosInstallHint(input: InstallHintInput): boolean {
  return isIosDevice(input) && !input.standalone && !input.dismissed;
}
