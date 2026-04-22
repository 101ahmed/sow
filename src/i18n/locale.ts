import type { Locale } from './storage'

const STORAGE = 'sow-locale'

export function readStoredLocale(): Locale {
  try {
    const v = localStorage.getItem(STORAGE) as Locale | null
    if (v === 'en' || v === 'ar') return v
  } catch {
    /* ignore */
  }
  if (typeof navigator !== 'undefined') {
    const n = navigator.language?.toLowerCase() ?? ''
    if (n.startsWith('ar')) return 'ar'
  }
  return 'ar'
}

export function writeStoredLocale(l: Locale) {
  try {
    localStorage.setItem(STORAGE, l)
  } catch {
    /* ignore */
  }
}

export type { Locale } from './storage'
