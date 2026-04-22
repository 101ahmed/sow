import { useMemo, useState, type FormEvent } from 'react'
import { filterByPeriod, startOfMonth, todayStr, toYMD } from './filters'
import { formatMoney } from './money'
import { UI_LANGS, useI18n } from './i18n/I18nContext'
import { parseAmountInput } from './parseAmount'
import {
  CATEGORIES,
  type CategoryId,
  type Period,
} from './types'
import { useExpenses } from './useExpenses'
import './App.css'

const PERIOD_KEYS: { id: Period; key: string }[] = [
  { id: 'today', key: 'period.today' },
  { id: 'week', key: 'period.week' },
  { id: 'month', key: 'period.month' },
  { id: 'all', key: 'period.all' },
]

function App() {
  const { t, locale, setLocale } = useI18n()
  const { list, add, remove } = useExpenses()
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<CategoryId>('food')
  const [date, setDate] = useState(todayStr)
  const [note, setNote] = useState('')
  const [period, setPeriod] = useState<Period>('today')
  const [formError, setFormError] = useState('')

  const visible = useMemo(
    () => filterByPeriod(list, period, todayStr()),
    [list, period]
  )

  const total = useMemo(
    () => visible.reduce((s, e) => s + e.amount, 0),
    [visible]
  )

  const monthTotal = useMemo(() => {
    const m = startOfMonth(todayStr())
    return list
      .filter((e) => e.date >= m && e.date <= todayStr())
      .reduce((s, e) => s + e.amount, 0)
  }, [list])

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setFormError('')

    const n = parseAmountInput(amount)
    if (n == null) {
      setFormError(t('form.errorAmount'))
      return
    }

    if (!date) {
      setFormError(t('form.errorDate'))
      return
    }

    add({
      amount: Math.round(n * 100) / 100,
      category,
      date,
      note: note.trim(),
    })
    setAmount('')
    setNote('')
    setDate(todayStr())
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(list, null, 2)], {
      type: 'application/json',
    })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `expenses-${toYMD(new Date())}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  function categoryLabel(id: CategoryId) {
    return t(`cat.${id}`)
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-top">
          <div>
            <h1>{t('app.title')}</h1>
            <p className="tagline">{t('app.tagline')}</p>
          </div>
          <nav
            className="lang-bar"
            aria-label={t('lang.switch')}
          >
            {UI_LANGS.map((row) => (
              <button
                key={row.id}
                type="button"
                className={row.id === locale ? 'active' : ''}
                onClick={() => setLocale(row.id)}
              >
                {t(row.nameKey)}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <section className="summary card">
        <div>
          <span className="summary-label">{t('summary.range')}</span>
          <strong className="summary-amount">
            {formatMoney(total, locale)}
          </strong>
        </div>
        <div>
          <span className="summary-label">{t('summary.month')}</span>
          <strong className="summary-amount dim">
            {formatMoney(monthTotal, locale)}
          </strong>
        </div>
      </section>

      <section className="card form-card">
        <h2>{t('form.addTitle')}</h2>
        <form onSubmit={onSubmit} className="form">
          <div className="field field-ltr" lang="en">
            <label htmlFor="amount">{t('form.amount')}</label>
            <input
              id="amount"
              type="text"
              inputMode="decimal"
              placeholder={t('form.amountPlaceholder')}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              autoComplete="off"
            />
          </div>
          <div className="field">
            <label htmlFor="category">{t('form.category')}</label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryId)}
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.emoji} {t(`cat.${c.id}`)}
                </option>
              ))}
            </select>
          </div>
          <div className="field field-ltr" lang="en">
            <label htmlFor="date">{t('form.date')}</label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="field field-wide">
            <label htmlFor="note">{t('form.note')}</label>
            <input
              id="note"
              type="text"
              placeholder={t('form.notePlaceholder')}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={200}
            />
          </div>
          {formError ? (
            <p className="form-error" role="alert">
              {formError}
            </p>
          ) : null}
          <button type="submit" className="btn primary">
            {t('form.submit')}
          </button>
        </form>
      </section>

      <section className="card list-card">
        <div className="list-header">
          <h2>{t('list.title')}</h2>
          <div
            className="segmented"
            role="tablist"
            aria-label={t('list.periodAria')}
          >
            {PERIOD_KEYS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={p.id === period ? 'active' : ''}
                onClick={() => setPeriod(p.id)}
              >
                {t(p.key)}
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="empty">{t('list.empty')}</p>
        ) : (
          <ul className="expense-list">
            {visible.map((row) => (
              <li key={row.id} className="expense-row">
                <div className="expense-main">
                  <span className="expense-emoji" aria-hidden>
                    {CATEGORIES.find((c) => c.id === row.category)?.emoji}
                  </span>
                  <div>
                    <div className="expense-title">
                      {categoryLabel(row.category)}
                    </div>
                    <div className="expense-meta">
                      {row.date}
                      {row.note ? ` · ${row.note}` : ''}
                    </div>
                  </div>
                </div>
                <div className="expense-actions">
                  <span className="expense-amount">
                    {formatMoney(row.amount, locale)}
                  </span>
                  <button
                    type="button"
                    className="btn icon danger"
                    onClick={() => remove(row.id)}
                    aria-label={t('list.delete')}
                    title={t('list.delete')}
                  >
                    ✕
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <p className="footer-actions">
          <button type="button" className="btn ghost" onClick={exportJson}>
            {t('list.export')}
          </button>
        </p>
        <p className="footer-note">{t('list.footer')}</p>
      </section>
    </div>
  )
}

export default App
