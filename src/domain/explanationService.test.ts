import { describe, expect, it } from 'vitest'
import { getExplanation } from './explanationService'
import { createMockLlmAdapter } from './mockLlmAdapter'
import type { AvailabilityResult } from './explainAvailability'

const availableResult: AvailabilityResult = {
  isAvailable: true,
  reasonCode: 'available',
  errorMessage: null,
}

const overlapResult: AvailabilityResult = {
  isAvailable: false,
  reasonCode: 'overlap',
  errorMessage: 'This time overlaps an existing booking.',
}

const blockedResult: AvailabilityResult = {
  isAvailable: false,
  reasonCode: 'room_blocked',
  errorMessage: 'Under maintenance.',
}

describe('getExplanation', () => {
  describe('available room', () => {
    it('returns an AI explanation for an available slot', () => {
      const result = getExplanation({
        roomLabel: 'Test Room',
        result: availableResult,
        adapter: createMockLlmAdapter('ok'),
      })
      expect(result.source).toBe('ai')
      expect(result.isAvailable).toBe(true)
      expect(result.explanation).toContain('Test Room')
    })
  })

  describe('unavailable room due to overlap', () => {
    it('returns an AI explanation that agrees with the unavailable result', () => {
      const result = getExplanation({
        roomLabel: 'Test Room',
        result: overlapResult,
        adapter: createMockLlmAdapter('ok'),
      })
      expect(result.source).toBe('ai')
      expect(result.isAvailable).toBe(false)
      expect(result.explanation).toContain('not available')
    })
  })

  describe('blocked room', () => {
    it('returns an AI explanation for a blocked room', () => {
      const result = getExplanation({
        roomLabel: 'Engineering Room',
        result: blockedResult,
        adapter: createMockLlmAdapter('ok'),
      })
      expect(result.source).toBe('ai')
      expect(result.isAvailable).toBe(false)
      expect(result.explanation).toContain('blocked')
    })
  })

  describe('invalid input', () => {
    it('rejects an empty room label with a fallback', () => {
      const result = getExplanation({
        roomLabel: '',
        result: availableResult,
        adapter: createMockLlmAdapter('ok'),
      })
      expect(result.source).toBe('fallback')
    })

    it('rejects a room label exceeding 120 characters with a fallback', () => {
      const longLabel = 'A'.repeat(121)
      const result = getExplanation({
        roomLabel: longLabel,
        result: availableResult,
        adapter: createMockLlmAdapter('ok'),
      })
      expect(result.source).toBe('fallback')
    })
  })

  describe('empty adapter output', () => {
    it('falls back when the adapter returns an empty string', () => {
      const result = getExplanation({
        roomLabel: 'Test Room',
        result: availableResult,
        adapter: createMockLlmAdapter('empty'),
      })
      expect(result.source).toBe('fallback')
      expect(result.isAvailable).toBe(true)
    })
  })

  describe('adapter error', () => {
    it('falls back when the adapter throws', () => {
      const result = getExplanation({
        roomLabel: 'Test Room',
        result: availableResult,
        adapter: createMockLlmAdapter('error'),
      })
      expect(result.source).toBe('fallback')
    })
  })

  describe('simulated timeout', () => {
    it('falls back when the adapter simulates a timeout', () => {
      const result = getExplanation({
        roomLabel: 'Test Room',
        result: availableResult,
        adapter: createMockLlmAdapter('timeout'),
      })
      expect(result.source).toBe('fallback')
    })
  })

  describe('contradictory explanation', () => {
    it('falls back when the adapter contradicts the availability result', () => {
      const result = getExplanation({
        roomLabel: 'Test Room',
        result: availableResult,
        adapter: createMockLlmAdapter('contradict'),
      })
      expect(result.source).toBe('fallback')
      expect(result.explanation).not.toContain('not available')
    })
  })

  describe('explanation length validation', () => {
    it('trims adapter output to a maximum of two sentences', () => {
      const result = getExplanation({
        roomLabel: 'Test Room',
        result: availableResult,
        adapter: createMockLlmAdapter('too_long'),
      })
      const sentenceCount = result.explanation
        .split(/[.!?]/)
        .filter((s) => s.trim().length > 0).length
      expect(sentenceCount).toBeLessThanOrEqual(2)
    })

    it('normal output is at most two sentences', () => {
      const result = getExplanation({
        roomLabel: 'Test Room',
        result: availableResult,
        adapter: createMockLlmAdapter('ok'),
      })
      const sentenceCount = result.explanation
        .split(/[.!?]/)
        .filter((s) => s.trim().length > 0).length
      expect(sentenceCount).toBeLessThanOrEqual(2)
    })
  })

  describe('fallback text correctness', () => {
    it('fallback for available result mentions free', () => {
      const result = getExplanation({
        roomLabel: 'Test Room',
        result: availableResult,
        adapter: createMockLlmAdapter('error'),
      })
      expect(result.explanation).toContain('free')
    })

    it('fallback for overlap result mentions overlap', () => {
      const result = getExplanation({
        roomLabel: 'Test Room',
        result: overlapResult,
        adapter: createMockLlmAdapter('error'),
      })
      expect(result.explanation).toContain('overlaps')
    })
  })
})
