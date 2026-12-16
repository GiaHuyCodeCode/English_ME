import type { OnboardingPatch, StudentOnboardingState } from '../types';

export type { OnboardingPatch, StudentOnboardingState };

export type HelpTopicId = 'coins' | 'heroes' | 'lobby' | 'submit' | 'arena' | 'srs' | 'shortcuts';

export interface HelpTopicSection {
  heading: string;
  items: string[];
}

export interface HelpShortcutItem {
  keys: string;
  action: string;
  context: string;
}

export interface HelpTopic {
  id: HelpTopicId;
  title: string;
  summary: string;
  badge?: string;
  sections: HelpTopicSection[];
  shortcuts?: HelpShortcutItem[];
}

export interface SandboxCard {
  id: string;
  word: string;
  phonetic: string;
  synonyms: string[];
  meaning: string;
  example: string;
}
