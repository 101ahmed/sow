/** يدعم الأرقام الإنجليزية والعربية والفواصل/النقاط العشرية الشائعة */
export function parseAmountInput(raw: string): number | null {
  if (!raw.trim()) return null

  const mapArDigit = (ch: string) => {
    const c = ch.codePointAt(0) ?? 0
    if (c >= 0x0660 && c <= 0x0669) return String(c - 0x0660)
    if (c >= 0x06f0 && c <= 0x06f9) return String(c - 0x06f0)
    return ch
  }

  let s = Array.from(raw.trim(), mapArDigit).join('')
  s = s.replaceAll('٫', '.').replaceAll('،', '.').replaceAll(',', '.')
  s = s.replace(/[^\d.]/g, '')

  const firstDot = s.indexOf('.')
  if (firstDot >= 0) {
    s =
      s.slice(0, firstDot + 1) +
      s.slice(firstDot + 1).replaceAll('.', '')
  }

  if (!s || s === '.') return null
  const n = parseFloat(s)
  if (Number.isNaN(n) || n <= 0) return null
  return n
}
