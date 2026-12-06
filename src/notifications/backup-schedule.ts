import { Instant, LocalDateTime, LocalTime, ZoneId } from '@js-joda/core'
import { BACKUP_REMINDER_HOUR } from '@/config'
import { BackupReminder } from '@/notifications/types'

export const getNextBackupDueDate = (
  { startDate, intervalMonths }: BackupReminder,
  now: number
): number | undefined => {
  if (startDate === undefined) return undefined

  let interval = 1
  while (getDueDate(startDate, intervalMonths * interval) <= now) interval++
  return getDueDate(startDate, intervalMonths * interval)
}

export const getLastBackupDueDate = (
  { startDate, intervalMonths }: BackupReminder,
  now: number
): number | undefined => {
  if (startDate === undefined) return undefined

  let lastDueDate: number | undefined
  for (let interval = 1; ; interval++) {
    const dueDate = getDueDate(startDate, intervalMonths * interval)
    if (dueDate > now) return lastDueDate
    lastDueDate = dueDate
  }
}

export const isBackupBannerDue = (
  reminder: BackupReminder,
  hiddenAt: number,
  now: number
): boolean => {
  if (!reminder.bannerEnabled) return false

  const lastDueDate = getLastBackupDueDate(reminder, now)
  return lastDueDate !== undefined && lastDueDate > hiddenAt
}

const getDueDate = (startDate: number, months: number): number =>
  LocalDateTime.ofInstant(Instant.ofEpochMilli(startDate), ZoneId.SYSTEM)
    .toLocalDate()
    .plusMonths(months)
    .atTime(LocalTime.of(BACKUP_REMINDER_HOUR))
    .atZone(ZoneId.SYSTEM)
    .toInstant()
    .toEpochMilli()
