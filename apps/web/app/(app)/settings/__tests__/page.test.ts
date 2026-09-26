import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

// Render smoke test for the logged-in Settings page (not covered by e2e).
// Data hooks are mocked at the module edge; the markup snapshot pins the
// rendered output so structural refactors can prove they changed nothing.

const state = vi.hoisted(() => {
  process.env.TZ = 'UTC'
  return {
    theme: 'dark' as string,
    permission: 'default' as NotificationPermission,
    supported: true,
    plan: 'free' as 'free' | 'pro',
    currentPeriodEnd: null as string | null,
    profile: null as null | { time_format: '12h' | '24h'; date_format: string },
    isUpdating: false,
  }
})

vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: state.theme, setTheme: vi.fn(), themes: [] }),
}))
vi.mock('@/hooks/use-auth', () => ({
  useAuth: () => ({
    user: { id: 'user-1', email: 'rocky@example.com', created_at: '2026-01-15T12:00:00Z' },
    loading: false,
    signOut: vi.fn(),
  }),
}))
vi.mock('@/hooks/use-profile', () => ({
  useProfile: () => ({
    profile: state.profile,
    isLoading: false,
    updateProfile: vi.fn(),
    isUpdating: state.isUpdating,
  }),
}))
vi.mock('@/hooks/use-web-notifications', () => ({
  useWebNotifications: () => ({
    permission: state.permission,
    supported: state.supported,
    isGranted: state.permission === 'granted',
    requestPermission: vi.fn(),
    show: vi.fn(),
  }),
}))
vi.mock('@/hooks/use-subscription', () => ({
  useSubscription: () => ({
    plan: state.plan,
    isPro: state.plan === 'pro',
    status: null,
    currentPeriodEnd: state.currentPeriodEnd,
    isLoading: false,
  }),
}))
vi.mock('@/lib/supabase/client', () => ({ createClient: vi.fn() }))

import { pinClock, renderPage, unpinClock } from '@/test/page-render'
import SettingsPage from '../page'

const render = () => renderPage(SettingsPage)

beforeAll(() => pinClock())
afterAll(() => unpinClock())

beforeEach(() => {
  state.theme = 'dark'
  state.permission = 'default'
  state.supported = true
  state.plan = 'free'
  state.currentPeriodEnd = null
  state.profile = null
  state.isUpdating = false
})

describe('SettingsPage', () => {
  it('renders every section for a free user with notifications not yet requested', () => {
    const html = render()
    for (const heading of ['Settings', 'Account', 'Plan &amp; Billing', 'Data', 'Notifications', 'Localization', 'Theme']) {
      expect(html).toContain(heading)
    }
    expect(html).toContain('rocky@example.com')
    expect(html).toContain('Member since 1/15/2026')
    expect(html).toContain('Upgrade to Pro')
    expect(html).toContain('5 habits · No AI features')
    expect(html).toContain('Enable notifications')
    expect(html).toContain('Export JSON')
    expect(html).toContain('Import JSON')
    expect(html).toMatchSnapshot()
  })

  it('renders the pro plan, granted notifications and saved preferences', () => {
    state.plan = 'pro'
    state.currentPeriodEnd = '2026-06-17T00:00:00Z'
    state.permission = 'granted'
    state.profile = { time_format: '24h', date_format: 'YYYY-MM-DD' }
    state.theme = 'forest'
    const html = render()
    expect(html).toContain('Manage billing')
    expect(html).toContain('Renews 6/17/2026')
    expect(html).toContain('Notifications enabled')
    expect(html).not.toContain('Upgrade to Pro')
    expect(html).toMatchSnapshot()
  })

  it('renders blocked notifications', () => {
    state.permission = 'denied'
    state.isUpdating = true
    const html = render()
    expect(html).toContain('Notifications blocked')
    expect(html).toMatchSnapshot()
  })

  it('hides the notifications card when unsupported', () => {
    state.supported = false
    const html = render()
    expect(html).not.toContain('Notifications')
    expect(html).toContain('Localization')
    expect(html).toMatchSnapshot()
  })
})
