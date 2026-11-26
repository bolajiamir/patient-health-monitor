import {describe, it, expect } from 'vitest'
import {TRANSITIONS, canTransition, isSlotStart, type Actor } from './policy'

const STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'] as const
const ACTORS: Actor[] = ['doctor', 'patient']

describe('canTransition()', () => {
  for (const from of STATUSES) for (const to of STATUSES) for  (const actor of ACTORS) {
    const expected = TRANSITIONS[from][to]?.includes(actor) ?? false
    it(`${from} -> ${to} by ${actor}: ${expected ? 'allowed' : 'denied'}`, () => {
      expect(canTransition(from, to, actor)).toBe(expected)
    })
  }
})

it('terminal states never move', () => {
  for (const to of STATUSES) for (const actor of ACTORS) {
    expect(canTransition('Completed', to, actor)).toBe(false)
    expect(canTransition('Cancelled', to, actor)).toBe(false)
  }
})

it('only a doctor can confirm', () => {
  expect(canTransition('Pending', 'Confirmed', 'patient')).toBe(false)
})

describe('isSlotStart', () => {
  it('accepts :00 and :30, rejects the rest', () => {
    expect(isSlotStart(new Date('2030-01-07T09:00:00Z'))).toBe(true)
    expect(isSlotStart(new Date('2030-01-07T09:30:00Z'))).toBe(true)
    expect(isSlotStart(new Date('2030-01-07T09:15:00Z'))).toBe(false)
    expect(isSlotStart(new Date('2030-01-07T09:00:01Z'))).toBe(false)
  })
})
