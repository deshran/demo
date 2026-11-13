import { english } from './english';
import { hindi } from './hindi';

export const languagePacks = {
  english,
  hindi
} as const;

export type LanguageCode = keyof typeof languagePacks;
export type LanguagePack = typeof english;