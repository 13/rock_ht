import { createElement, type ComponentType } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { vi } from 'vitest'

/**
 * Helpers for render smoke tests of the logged-in app pages. Data hooks are
 * mocked per test file (vi.mock at the module edge); these helpers make the
 * static markup deterministic and snapshot-friendly.
 *
 * Call `process.env.TZ = 'UTC'` inside `vi.hoisted` before anything reads a
 * date, then `pinClock()` in `beforeAll` and `unpinClock()` in `afterAll`.
 */

export const FIXED_NOW = new Date('2026-05-17T12:00:00Z') // a Sunday

const origToLocaleDateString = Date.prototype.toLocaleDateString

export function pinClock(now: Date = FIXED_NOW) {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(now)
  // Pin locale-dependent output so snapshots are machine-independent.
  vi.spyOn(Date.prototype, 'toLocaleDateString').mockImplementation(function (this: Date) {
    return origToLocaleDateString.call(this, 'en-US', { timeZone: 'UTC' })
  })
}

export function unpinClock() {
  vi.useRealTimers()
  vi.restoreAllMocks()
}

/** Static markup with one tag per line, so snapshot diffs stay readable. */
export function renderPage(Page: ComponentType) {
  return renderToStaticMarkup(createElement(Page)).replace(/></g, '>\n<')
}
