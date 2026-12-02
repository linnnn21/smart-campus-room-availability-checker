import { describe, expect, it } from 'vitest'
import { createMockLlmAdapter } from './mockLlmAdapter'
import type { AvailabilityResult } from './explainAvailability'

const availableResult: AvailabilityResult = {
  isAvailable: true,
  reasonCode: 'available',
  errorMessage: null,
}

describe('mockLlmAdapter', () => {
  it('generates a normal explanation for an available room', () => {
    const adapter = createMockLlmAdapter('ok')
    const text = adapter.generate({ roomLabel: 'Test Room', isAvailable: true, reasonCode: 'available' })
    expect(text).toContain('Test Room')
    expect(text).toContain('free')
  })

  it('generates a normal explanation for an unavailable room', () => {
    const adapter = createMockLlmAdapter('ok')
    const text = adapter.generate({ roomLabel: 'Test Room', isAvailable: false, reasonCode: 'overlap' })
    expect(text).toContain('not available')
    expect(text).toContain('overlaps')
  })

  it('returns empty string in empty mode', () => {
    const adapter = createMockLlmAdapter('empty')
    expect(adapter.generate({ roomLabel: 'Test Room', ...availableResult })).toBe('')
  })

  it('throws in error mode', () => {
    const adapter = createMockLlmAdapter('error')
    expect(() => adapter.generate({ roomLabel: 'Test Room', ...availableResult })).toThrow()
  })

  it('throws in timeout mode', () => {
    const adapter = createMockLlmAdapter('timeout')
    expect(() => adapter.generate({ roomLabel: 'Test Room', ...availableResult })).toThrow('timeout')
  })

  it('produces a contradictory statement in contradict mode for available result', () => {
    const adapter = createMockLlmAdapter('contradict')
    const text = adapter.generate({ roomLabel: 'Test Room', isAvailable: true, reasonCode: 'available' })
    expect(text).toContain('not available')
  })

  it('produces more than two sentences in too_long mode', () => {
    const adapter = createMockLlmAdapter('too_long')
    const text = adapter.generate({ roomLabel: 'Test Room', ...availableResult })
    const sentenceCount = text.split(/[.!?]/).filter((s) => s.trim().length > 0).length
    expect(sentenceCount).toBeGreaterThan(2)
  })
})
