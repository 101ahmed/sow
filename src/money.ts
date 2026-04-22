import type { Locale } from './i18n/storage'

/** غيّر العملة من هنا إن لزم (مثلاً: USD، SAR، EGP) */
const CURRENCY = 'EGP'

const intlFor = (() => {
  const cache = new Map<string, Intl.NumberFormat | null>()
  return (locale: Locale): Intl.NumberFormat | null => {
    const k = `${locale}|${CURRENCY}`
    if (cache.has(k)) return cache.get(k) ?? null
    const loc = locale === 'ar' ? 'ar-EG' : 'en'
    let f: Intl.NumberFormat | null
    try {
      f = new Intl.NumberFormat(loc, {
        style: 'currency',
        currency: CURRENCY,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      })
    } catch {
      f = null
    }
    cache.set(k, f)
    return f
  }
})()

export function formatMoney(amount: number, locale: Locale) {
  if (!Number.isFinite(amount)) return '—'
  const f = intlFor(locale)
  if (f) {
    try {
      return f.format(amount)
    } catch {
      // fallback
    }
  }
  return `${amount.toFixed(2)} ${CURRENCY}`
}
