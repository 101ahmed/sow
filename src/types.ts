export type CategoryId =
  | 'food'
  | 'transport'
  | 'bills'
  | 'shopping'
  | 'health'
  | 'entertainment'
  | 'other'

export interface Expense {
  id: string
  amount: number
  category: CategoryId
  date: string
  note: string
  createdAt: string
}

export const CATEGORIES: { id: CategoryId; emoji: string }[] = [
  { id: 'food', emoji: '🍽️' },
  { id: 'transport', emoji: '🚗' },
  { id: 'bills', emoji: '📄' },
  { id: 'shopping', emoji: '🛒' },
  { id: 'health', emoji: '💊' },
  { id: 'entertainment', emoji: '🎬' },
  { id: 'other', emoji: '📌' },
]

export type Period = 'today' | 'week' | 'month' | 'all'
