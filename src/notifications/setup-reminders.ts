import {
  backupReminderObservable,
  startBackupReminderIfNew,
} from '@/storage/backup-storage'
import { getBleedingDaysSortedByDate } from '@/db'
import nothingChanged from '@/db/db-unchanged'
import i18n from '@/i18n/i18n'
import {
  advanceNoticeDaysObservable,
  periodReminderObservable,
  tempReminderObservable,
} from '@/storage/local-storage'

import { updateBackupReminder } from '@/notifications/backup'
import { isAuthorized } from '@/notifications/notifications'
import { updateTemperatureReminder } from '@/notifications/temperature'
import { BackupReminder, TemperatureReminder } from '@/notifications/types'
import { updatePeriodReminder } from '@/notifications/period'

const logError = (error: unknown): void =>
  console.error('Error updating reminder:', error)

const onPeriodInputChange = (): void => {
  updatePeriodReminder().catch(logError)
}

const onTemperatureReminderChange = (reminder: TemperatureReminder): void => {
  updateTemperatureReminder(reminder).catch(logError)
}

const onBackupReminderChange = (reminder: BackupReminder): void => {
  updateBackupReminder(reminder).catch(logError)
}

const onBleedingDaysChange = (_: unknown, changes: unknown): void => {
  // realm also fires on registration and without actual changes
  if (!nothingChanged(changes)) onPeriodInputChange()
}

export const refreshReminders = (): void => {
  onPeriodInputChange()
  onTemperatureReminderChange(tempReminderObservable.value)
  onBackupReminderChange(backupReminderObservable.value)
}

export const setupReminders = (): (() => void) => {
  const bleedingDays = getBleedingDaysSortedByDate()
  bleedingDays.addListener(onBleedingDaysChange)
  i18n.on('languageChanged', refreshReminders)
  startBackupReminderIfNew(isAuthorized).catch(logError)

  const unsubscribers: (() => void)[] = [
    periodReminderObservable(onPeriodInputChange, false),
    advanceNoticeDaysObservable(onPeriodInputChange, false),
    tempReminderObservable(onTemperatureReminderChange, false),
    backupReminderObservable(onBackupReminderChange, false),
  ]

  return () => {
    bleedingDays.removeListener(onBleedingDaysChange)
    i18n.off('languageChanged', refreshReminders)
    unsubscribers.forEach((unsubscribe) => unsubscribe())
  }
}
