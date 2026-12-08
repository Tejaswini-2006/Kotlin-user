import type { SupportedLanguage } from '../types';
import { EN_STRINGS } from './en';
import { HI_STRINGS } from './hi';
import { MR_STRINGS } from './mr';
import type { UiStrings } from './types';

const TRANSLATIONS: Record<SupportedLanguage, UiStrings> = {
  en: EN_STRINGS,
  hi: HI_STRINGS,
  mr: MR_STRINGS,
};

/**
 * Returns localized UI copy for English, Hindi, or Marathi.
 */
export function getStrings(language: SupportedLanguage): UiStrings {
  return TRANSLATIONS[language];
}
