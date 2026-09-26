import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CompletionRow, HabitWithFrequency, JournalEntry, StreakRow } from '@rock_ht/types'

// Render smoke test for the logged-in Dashboard (Today) page (not covered by
// e2e). Data hooks are mocked at the module edge; the markup snapshots pin
// the rendered output so structural refactors can prove they changed nothing.

const state = vi.hoisted(() => {
  process.env.TZ = 'UTC'
  return {
    habits: [] as HabitWithFrequency[],
    isLoading: false,
    completedTodayIds: new Set<string>(),
    completedYesterdayIds: new Set<string>(),
    todayCompletionMap: new Map<string, CompletionRow>(),
    monthCompletions: [] as CompletionRow[],
    streaks: new Map<string, StreakRow>(),
    todayEntry: null as JournalEntry | null,
  }
})

// next/link lives in the repo-root node_modules next to the mobile app's
// React copy; render it as the plain anchor it produces on the server.
vi.mock('next/link', async () => {
  const { createElement } = await import('react')
  return {
    default: ({ href, children, ...rest }: { href: string; children?: unknown }) =>
      createElement('a', { href, ...rest }, children as never),
  }
})
vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: 'dark', setTheme: vi.fn(), themes: [] }),
}))
vi.mock('@/hooks/use-habits', () => ({
  useHabits: () => ({
    habits: state.habits,
    isLoading: state.isLoading,
    createHabit: vi.fn(),
    updateHabit: vi.fn(),
    archiveHabit: vi.fn(),
    deleteHabit: vi.fn(),
    isAtHabitLimit: false,
  }),
}))
vi.mock('@/hooks/use-completions', () => ({
  useCompletions: () => ({
    completedTodayIds: state.completedTodayIds,
    toggleCompletion: vi.fn(),
    monthCompletions: state.monthCompletions,
    completedYesterdayIds: state.completedYesterdayIds,
    todayCompletionMap: state.todayCompletionMap,
    logYesterday: vi.fn(),
    isLoggingYesterday: false,
    updateNote: vi.fn(),
  }),
}))
vi.mock('@/hooks/use-streaks', () => ({
  useStreaks: () => ({ getStreak: (id: string) => state.streaks.get(id) ?? null }),
}))
vi.mock('@/hooks/use-journal', () => ({
  useJournal: () => ({ todayEntry: state.todayEntry }),
}))
vi.mock('@/hooks/use-realtime', () => ({ useRealtimeSync: vi.fn() }))
vi.mock('@/hooks/use-keyboard-shortcuts', () => ({ useKeyboardShortcuts: vi.fn() }))
vi.mock('@/hooks/use-web-notifications', () => ({ useHabitReminders: vi.fn() }))

import { pinClock, renderPage, unpinClock } from '@/test/page-render'
import DashboardPage from '../page'

const render = () => renderPage(DashboardPage)

function habit(id: string, title: string, icon: string, color: string, sort: number): HabitWithFrequency {
  return {
    id,
    user_id: 'user-1',
    title,
    description: null,
    icon,
    color,
    frequency: { type: 'daily' },
    target_value: 1,
    target_unit: null,
    reminder_time: null,
    reminder_enabled: false,
    is_archived: false,
    sort_order: sort,
    created_at: '2026-04-01T08:00:00Z',
    updated_at: '2026-04-01T08:00:00Z',
    deleted_at: null,
  }
}

function completion(habitId: string, date: string, note: string | null = null): CompletionRow {
  return {
    id: `c-${habitId}-${date}`,
    habit_id: habitId,
    user_id: 'user-1',
    completed_date: date,
    value: 1,
    note,
    created_at: `${date}T09:00:00Z`,
    updated_at: `${date}T09:00:00Z`,
    deleted_at: null,
  }
}

function streak(habitId: string, current: number, longest: number): StreakRow {
  return {
    habit_id: habitId,
    user_id: 'user-1',
    current_streak: current,
    longest_streak: longest,
    last_completed_date: '2026-05-17',
    updated_at: '2026-05-17T09:00:00Z',
  }
}

function seed() {
  const run = habit('h-run', 'Morning run', '🏃', '#22c55e', 0)
  const read = habit('h-read', 'Read 20 pages', '📚', '#6366f1', 1)
  const water = habit('h-water', 'Drink water', '💧', '#06b6d4', 2)
  const archived = { ...habit('h-old', 'Old habit', '🎨', '#ec4899', 3), is_archived: true }
  state.habits = [run, read, water, archived]
  const runToday = completion('h-run', '2026-05-17', 'Felt great')
  state.completedTodayIds = new Set(['h-run'])
  state.todayCompletionMap = new Map([['h-run', runToday]])
  state.completedYesterdayIds = new Set(['h-run'])
  state.monthCompletions = [
    runToday,
    completion('h-run', '2026-05-16'),
    completion('h-read', '2026-05-12'),
    completion('h-water', '2026-05-11'),
    completion('h-run', '2026-05-10'),
  ]
  state.streaks = new Map([
    ['h-run', streak('h-run', 12, 30)],
    ['h-read', streak('h-read', 3, 9)],
  ])
  state.todayEntry = {
    id: 'j-today',
    user_id: 'user-1',
    habit_id: null,
    entry_date: '2026-05-17',
    content: 'Solid day. Ran early and read before bed.',
    mood: 4,
    created_at: '2026-05-17T20:00:00Z',
    updated_at: '2026-05-17T20:00:00Z',
    deleted_at: null,
  }
}

beforeAll(() => pinClock())
afterAll(() => unpinClock())

beforeEach(() => {
  state.isLoading = false
  seed()
})

describe('DashboardPage', () => {
  it('renders progress, habits, grace recovery and nudges', () => {
    const html = render()
    expect(html).toContain('Today')
    expect(html).toContain('Your daily habits')
    expect(html).toContain('1 of 3 habits done')
    expect(html).toContain('33%')
    expect(html).toContain('This week')
    expect(html).toContain('Add habit')
    for (const title of ['Morning run', 'Read 20 pages', 'Drink water']) {
      expect(html).toContain(title)
    }
    expect(html).not.toContain('Old habit')
    expect(html).toContain('Grace recovery')
    expect(html.match(/Log yesterday/g)).toHaveLength(2)
    expect(html).toContain('Ask your AI coach')
    expect(html).toContain('Today’s reflection')
    expect(html).toContain('Solid day. Ran early and read before bed.')
    expect(html).toMatchSnapshot()
  })

  it('renders skeletons while loading', () => {
    state.isLoading = true
    const html = render()
    expect(html).not.toContain('Morning run')
    expect(html).not.toContain('Ask your AI coach')
    expect(html).not.toContain('Grace recovery')
    expect(html).toMatchSnapshot()
  })

  it('renders the empty state and the reflection prompt without data', () => {
    state.habits = []
    state.completedTodayIds = new Set()
    state.completedYesterdayIds = new Set()
    state.todayCompletionMap = new Map()
    state.monthCompletions = []
    state.todayEntry = null
    const html = render()
    expect(html).toContain('No habits for today')
    expect(html).toContain('Add your first habit')
    expect(html).toContain('How was your day? Tap to write a reflection…')
    expect(html).not.toContain('This week')
    expect(html).toMatchSnapshot()
  })
})
