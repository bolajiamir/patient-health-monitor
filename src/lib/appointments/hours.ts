import { SLOT_MINUTES } from './policy'

const TZ = process.env.CLINIC_TIMEZONE ?? 'UTC'
const OPEN_HOUR = 8
const CLOSE_HOUR = 17

export function isWithinClinicHours(start: Date): boolean {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(start)
  const get = (t: string) => parts.find(p => p.type === t)!.value
  const day = get('weekday')
  const minutes = Number(get('hour')) * 60 + Number(get('minute'))
  if (day === 'Sat' || day === 'Sun') return false
  return minutes >= OPEN_HOUR * 60 && minutes + SLOT_MINUTES <= CLOSE_HOUR * 60
}
