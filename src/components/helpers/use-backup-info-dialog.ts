import { useEffect } from 'react'
import { Alert } from 'react-native'

import {
  backupReminderObservable,
  DEFAULT_BACKUP_REMINDER,
  getBackupInfoFlag,
  setBackupInfoFlag,
} from '@/storage/backup-storage'
import { BACKUP_INFO_MIN_CYCLE_DAYS } from '@/config'
import { getCycleDaysSortedByDate } from '@/db'
import i18n from '@/i18n/i18n'

type Navigate = (page: string) => void

export const useBackupInfoDialog = (navigate: Navigate): void => {
  useEffect(() => {
    showBackupInfoIfDue(navigate).catch(console.error)
  }, [navigate])
}

const showBackupInfoIfDue = async (navigate: Navigate): Promise<void> => {
  if (await getBackupInfoFlag()) return
  if (getCycleDaysSortedByDate().length < BACKUP_INFO_MIN_CYCLE_DAYS) return

  await setBackupInfoFlag()
  showBackupInfoDialog(navigate)
}

const showBackupInfoDialog = (navigate: Navigate): void => {
  const { intervalMonths } =
    backupReminderObservable.value ?? DEFAULT_BACKUP_REMINDER
  const translationKey = 'backupInfoDialog'

  Alert.alert(
    i18n.t(`${translationKey}.title`),
    i18n.t(`${translationKey}.text`, { count: intervalMonths }),
    [
      { text: i18n.t('shared.ok'), style: 'cancel' },
      {
        text: i18n.t(`${translationKey}.backUpNow`),
        onPress: () => navigate('DataManagement'),
      },
    ]
  )
}
