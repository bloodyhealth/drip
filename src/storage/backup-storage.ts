import AsyncStorage from '@react-native-async-storage/async-storage'
// @ts-expect-error
import Observable from 'obv'
import { BACKUP_REMINDER_INTERVAL_MONTHS_INIT_VALUE } from '@/config'
import { setObvWithInitValue } from '@/storage/local-storage'
import { BackupReminder } from '@/notifications/types'

export const DEFAULT_BACKUP_REMINDER: BackupReminder = {
  notificationEnabled: false,
  bannerEnabled: true,
  intervalMonths: BACKUP_REMINDER_INTERVAL_MONTHS_INIT_VALUE,
}

export const backupReminderObservable = Observable()
setObvWithInitValue(
  'backupReminder',
  backupReminderObservable,
  DEFAULT_BACKUP_REMINDER
)

export async function saveBackupReminder(
  reminder: BackupReminder
): Promise<void> {
  await AsyncStorage.setItem('backupReminder', JSON.stringify(reminder))
  backupReminderObservable.set(reminder)
}

export async function startBackupReminderIfNew(
  isNotificationAllowed: () => Promise<boolean>
): Promise<void> {
  if (await AsyncStorage.getItem('backupReminder')) return

  await saveBackupReminder({
    ...DEFAULT_BACKUP_REMINDER,
    notificationEnabled: await isNotificationAllowed(),
    startDate: Date.now(),
  })
}

export const backupBannerHiddenAtObservable = Observable()
setObvWithInitValue('backupBannerHiddenAt', backupBannerHiddenAtObservable, 0)

export async function hideBackupBanner(): Promise<void> {
  const now = Date.now()
  await AsyncStorage.setItem('backupBannerHiddenAt', JSON.stringify(now))
  backupBannerHiddenAtObservable.set(now)
}

export async function getHasSeenBackupInfo(): Promise<boolean> {
  return (await AsyncStorage.getItem('backupInfoSeen')) === 'true'
}

export async function setHasSeenBackupInfo(): Promise<void> {
  await AsyncStorage.setItem('backupInfoSeen', JSON.stringify(true))
}
