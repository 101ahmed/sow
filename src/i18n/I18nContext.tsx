import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { t as translate } from './catalog'
import { readStoredLocale, writeStoredLocale, type Locale } from './locale'

export const UI_LANGS: { id: Locale; nameKey: string }[] = [
  { id: 'ar', nameKey: 'lang.name.ar' },
  { id: 'en', nameKey: 'lang.name.en' },
]

type I18n = {
  locale: Locale
  setLocale: (l: Locale) => void
  t: (key: string) => string
  isRtl: boolean
}

const Ctx = createContext<I18n | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => readStoredLocale())

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l)
    writeStoredLocale(l)
  }, [])

  const t = useCallback(
    (key: string) => translate(locale, key),
    [locale]
  )

  const isRtl = locale === 'ar'

  useEffect(() => {
    const el = document.documentElement
    el.lang = locale === 'ar' ? 'ar' : 'en'
    el.dir = isRtl ? 'rtl' : 'ltr'
    document.title = translate(locale, 'meta.title') || 'Daily'
    const meta = document.querySelector('meta[name="description"]')
    if (meta) {
      meta.setAttribute('content', translate(locale, 'meta.description'))
    }
  }, [locale, isRtl])

  const value = useMemo(
    () => ({ locale, setLocale, t, isRtl }),
    [locale, setLocale, t, isRtl]
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useI18n() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useI18n must be used inside I18nProvider')
  return v
}
