import { AndroidImportance, RepeatFrequency } from 'react-native-notify-kit'
import i18n from '@/i18n/i18n'
import { getNextBackupDueDate } from '@/notifications/backup-schedule'
import {
  cancelReminder,
  ReminderContent,
  scheduleReminder,
} from '@/notifications/notifications'
import { BackupReminder } from '@/notifications/types'

export const updateBackupReminder = async (
  reminder: BackupReminder | undefined
): Promise<void> => {
  await cancelReminder('backup')
  if (!reminder?.notificationEnabled) return

  const nextDueDate = getNextBackupDueDate(reminder, Date.now())
  if (nextDueDate === undefined) return

  await scheduleReminder(
    'backup',
    getContent(),
    nextDueDate,
    RepeatFrequency.MONTHLY,
    reminder.intervalMonths
  )
}

const getContent = (): ReminderContent => ({
  title: i18n.t('sideMenu.settings.reminders.backupReminder.title'),
  body: i18n.t('sideMenu.settings.reminders.backupReminder.notification'),
  channelName: i18n.t('notifications.backup.channelName'),
  importance: AndroidImportance.DEFAULT,
})
