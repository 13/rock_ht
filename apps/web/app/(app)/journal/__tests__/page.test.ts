import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { JournalEntry } from '@rock_ht/types'

// Render smoke test for the logged-in Journal page (not covered by e2e).
// The journal hook is mocked at the module edge; the markup snapshots pin
// the rendered output so structural refactors can prove they changed nothing.

const state = vi.hoisted(() => {
  process.env.TZ = 'UTC'
  return {
    entries: [] as JournalEntry[],
    todayEntry: null as JournalEntry | null,
    todayEntryLoading: false,
    isLoading: false,
    isSavingToday: false,
  }
})

vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: 'dark', setTheme: vi.fn(), themes: [] }),
}))
vi.mock('@/hooks/use-journal', () => ({
  useJournal: () => ({
    entries: state.entries,
    todayEntry: state.todayEntry,
    todayEntryLoading: state.todayEntryLoading,
    isLoading: state.isLoading,
    createEntry: vi.fn(),
    updateEntry: vi.fn(),
    deleteEntry: vi.fn(),
    upsertToday: vi.fn(),
    upsertTodayAsync: vi.fn(),
    isCreating: false,
    isUpdating: false,
    isSavingToday: state.isSavingToday,
  }),
}))

import { pinClock, renderPage, unpinClock } from '@/test/page-render'
import JournalPage from '../page'

const render = () => renderPage(JournalPage)

function entry(
  id: string,
  date: string,
  content: string,
  mood: number | null,
  habitId: string | null = null
): JournalEntry {
  return {
    id,
    user_id: 'user-1',
    habit_id: habitId,
    entry_date: date,
    content,
    mood,
    created_at: `${date}T20:00:00Z`,
    updated_at: `${date}T20:00:00Z`,
    deleted_at: null,
  }
}

function seed() {
  const today = entry('j-today', '2026-05-17', 'Quiet Sunday. Long walk, no screens after nine.', 4)
  state.todayEntry = today
  state.entries = [
    today,
    entry('j-0515', '2026-05-15', 'Hard day but I still ran.', 2),
    entry('j-0510-habit', '2026-05-10', 'Note on the reading habit.', null, 'h-read'),
    entry('j-0428', '2026-04-28', 'First entry. Starting fresh.', 5),
  ]
}

beforeAll(() => pinClock())
afterAll(() => unpinClock())

beforeEach(() => {
  state.todayEntryLoading = false
  state.isLoading = false
  state.isSavingToday = false
  seed()
})

describe('JournalPage', () => {
  it("renders today's reflection and past entries grouped by month", () => {
    const html = render()
    expect(html).toContain('Journal')
    expect(html).toContain('4 entries')
    expect(html).toContain('Sunday, May 17')
    expect(html).toContain('Today’s reflection')
    expect(html).toContain('Inspire me')
    expect(html).toContain('Quiet Sunday. Long walk, no screens after nine.')
    expect(html).toContain('8 words')
    expect(html).toContain('Past entries')
    expect(html).toContain('New entry')
    expect(html).toContain('May 2026')
    expect(html).toContain('April 2026')
    expect(html).toContain('Hard day but I still ran.')
    expect(html).toContain('First entry. Starting fresh.')
    expect(html).toMatchSnapshot()
  })

  it('renders loading skeletons and the saving indicator', () => {
    state.todayEntryLoading = true
    state.isLoading = true
    state.isSavingToday = true
    state.todayEntry = null
    const html = render()
    expect(html).toContain('Saving…')
    expect(html.match(/skeleton rounded-lg h-28 w-full/g)).toHaveLength(3)
    expect(html).toContain('skeleton rounded-lg h-32 w-full')
    expect(html).not.toContain('Hard day but I still ran.')
    expect(html).toMatchSnapshot()
  })

  it('renders the empty state with a single entry', () => {
    state.entries = [entry('j-today', '2026-05-17', 'Just today.', null)]
    state.todayEntry = state.entries[0]!
    const html = render()
    expect(html).toContain('1 entry')
    expect(html).toContain('No past entries yet')
    expect(html).toContain('2 words')
    expect(html).toMatchSnapshot()
  })
})
