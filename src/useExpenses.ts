import { useCallback, useEffect, useState } from 'react'
import type { Expense } from './types'

const STORAGE_KEY = 'daily-expenses-v1'

function compareByDate(a: Expense, b: Expense) {
  const d = b.date.localeCompare(a.date)
  if (d !== 0) return d
  return b.createdAt.localeCompare(a.createdAt)
}

function read(): Expense[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return [...(parsed as Expense[])].sort(compareByDate)
  } catch {
    return []
  }
}

function newId() {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID()
    }
  } catch {
    // متصفح قديم أو سياق غير آمن
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function write(data: Expense[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // وضع خاص/تخزين ممتلئ — لا نُسقِط التطبيق
  }
}

export function useExpenses() {
  const [list, setList] = useState<Expense[]>(() => read())

  useEffect(() => {
    write(list)
  }, [list])

  const add = useCallback((e: Omit<Expense, 'id' | 'createdAt'>) => {
    const row: Expense = {
      ...e,
      id: newId(),
      createdAt: new Date().toISOString(),
    }
    setList((prev) => [row, ...prev].sort(compareByDate))
  }, [])

  const remove = useCallback((id: string) => {
    setList((prev) => prev.filter((x) => x.id !== id))
  }, [])

  return { list, add, remove }
}
