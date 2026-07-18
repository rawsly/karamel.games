export type Language = 'en' | 'tr'

export const languageStorageKey = 'karamel.games.language'

function isLanguage(value: string | null): value is Language {
  return value === 'en' || value === 'tr'
}

export function detectLanguage(languages: readonly string[]): Language {
  for (const language of languages) {
    const baseLanguage = language.toLowerCase().split('-')[0]

    if (baseLanguage === 'en' || baseLanguage === 'tr') return baseLanguage
  }

  return 'en'
}

export function getInitialLanguage(
  storage: Pick<Storage, 'getItem'>,
  browserLanguages: readonly string[],
): Language {
  let savedLanguage: string | null

  try {
    savedLanguage = storage.getItem(languageStorageKey)
  } catch {
    return detectLanguage(browserLanguages)
  }

  return isLanguage(savedLanguage)
    ? savedLanguage
    : detectLanguage(browserLanguages)
}

export function saveLanguage(
  storage: Pick<Storage, 'setItem'>,
  language: Language,
) {
  try {
    storage.setItem(languageStorageKey, language)
  } catch {
    // The in-memory choice still applies when browser storage is unavailable.
  }
}
