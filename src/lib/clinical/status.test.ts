import {describe, it, expect} from 'vitest'
import {deriveHealthStatus, bloodPressureBand, heartRateBand, temperatureBand} from './status'

const normal = { systolic: 118, diastolic: 76, heartRate: 68, temperature: 36.8 }

describe('bloodPressureBand (AHA)', () => {
  it.each([
    [118, 76, 'Normal'],
    [119, 79, 'Normal'],
    [120, 79, 'Warning'],   // AHA "elevated"
    [129, 79, 'Warning'],
    [130, 85, 'Warning'],   // stage 1
    [139, 89, 'Warning'],
    [140, 90, 'Warning'],   // stage 2
    [179, 119, 'Warning'],
    [180, 100, 'Warning'],  // boundary: AHA severe is >180
    [181, 100, 'Critical'],
    [150, 120, 'Warning'],  // boundary: severe diastolic is >120
    [150, 121, 'Critical'],
    [85, 55, 'Critical'],   // hypotension
  ])('systolic %i / diastolic %i → %s', (s, d, expected) => {
    expect(bloodPressureBand(s, d)).toBe(expected)
  })
})


describe('temperatureBand (NEWS2)', () => {
  it.each([
    [35.0, 'Critical'], [35.1, 'Warning'], [36.0, 'Warning'],
    [36.1, 'Normal'],   [38.0, 'Normal'],  [38.1, 'Warning'],
    [39.0, 'Warning'],  [39.1, 'Critical'],
  ])('%f °C → %s', (t, expected) => {
    expect(temperatureBand(t)).toBe(expected)
  })
})

describe('deriveHealthStatus', () => {
  it('is Normal when everything is in band', () => {
    expect(deriveHealthStatus(normal)).toBe('Normal')
  })

  it('takes the WORST parameter, not the average', () => {
    expect(deriveHealthStatus({ ...normal, systolic: 190 })).toBe('Critical')
  })

  it('does not let three normals mask one warning', () => {
    expect(deriveHealthStatus({ ...normal, temperature: 38.4 })).toBe('Warning')
  })

  it('reports Critical for a bradycardic reading', () => {
    expect(deriveHealthStatus({ ...normal, heartRate: 38 })).toBe('Critical')
  })
})
