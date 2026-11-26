import type {HealthRecord, HealthStatus} from '@/generated/prisma/client'
import { BP, HR, TEMP } from './thresholds'

export type VitalsReading = Pick<
HealthRecord,
'systolic' | 'diastolic' | 'heartRate' | 'temperature'
>

const SEVERITY: Record<HealthStatus, number> = {Normal: 0, Warning: 1, Critical: 2}

function worst(statuses: HealthStatus[]): HealthStatus {
  return statuses.reduce(
    (acc, s) => (SEVERITY[s] > SEVERITY[acc]? s : acc),
    'Normal'
  )
}


export function bloodPressureBand(systolic: number, diastolic: number): HealthStatus {
  if (systolic > BP.severeSystolic || diastolic > BP.severeDiastolic) return 'Critical'
  if (systolic < BP.hypotensiveSystolic) return 'Critical'
  if (systolic >= BP.normalSystolic || diastolic >= BP.normalDiastolic) return 'Warning'
  return 'Normal'
}

export function heartRateBand(heartRate: number): HealthStatus {
  if (heartRate <= HR.criticalLow || heartRate >= HR.criticalHigh + 1) return 'Critical'
  if (heartRate <= HR.warnLow || heartRate >= HR.warnHigh + 1) return 'Warning'
  return 'Normal'
}

export function temperatureBand(temperature: number): HealthStatus {
  if (temperature <= TEMP.criticalLow || temperature >= TEMP.criticalHigh + 0.1) return 'Critical'
  if (temperature <= TEMP.warnLow || temperature >= TEMP.warnHigh + 0.1) return 'Warning'
  return 'Normal'
}

export function deriveHealthStatus(v: VitalsReading): HealthStatus {
  return worst([
    bloodPressureBand(v.systolic, v.diastolic),
    heartRateBand(v.heartRate),
    temperatureBand(v.temperature)
  ])
}
