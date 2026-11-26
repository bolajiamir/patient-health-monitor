/**
using AHA/ACC 2026 categories, collapsed to 3 levels
Normal <120/<80
Warning 120-170 / 80-119
Critical >180 or >120

*/
export const BP = {
  severeSystolic: 180,
  severeDiastolic: 120,
  normalSystolic: 120,
  normalDiastolic: 80,
  hypotensiveSystolic: 90,
} as const

/**
Heart rate - NEWS2 per-parameter bands
<= 40 Critical
41-50 Warning
51-90 Normal
91-130 Warning 
>= 130 Critical
*/
export const HR = {
  criticalLow: 40,
  warnLow: 50,
  warnHigh: 90,
  criticalHigh: 130
} as const


/**
Temperature (in celscius) - NEWS2 per-parameter bands
*/

export const TEMP = {
  criticalLow: 35.0,
  warnLow: 36.0,
  warnHigh: 38.0,
  criticalHigh: 39.0
} as const
