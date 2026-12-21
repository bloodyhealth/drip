import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'

import AppSwitch from '@/components/common/app-switch'
import { AppText } from '@/components/common/app-text'
import { StepSlider } from '@/components/inputs/step-slider'

import {
  backupReminderObservable,
  saveBackupReminder,
} from '@/storage/backup-storage'
import {
  BACKUP_REMINDER_INTERVAL_MONTHS_MAX,
  BACKUP_REMINDER_INTERVAL_MONTHS_MIN,
} from '@/config'
import { BackupReminder as BackupReminderSettings } from '@/notifications/types'
import { useNotificationPermission } from '@/notifications/use-notification-permission'

interface BackupReminderProps {
  requestPermission: () => Promise<boolean>
}

export const BackupReminder = ({ requestPermission }: BackupReminderProps) => {
  const { t } = useTranslation(undefined, {
    keyPrefix: 'sideMenu.settings.reminders.backupReminder',
  })
  const { isGranted } = useNotificationPermission()
  const { reminder, update, rescheduleReminder } = useBackupReminderState()
  const count = reminder.intervalMonths
  const isNotificationOn = reminder.notificationEnabled && isGranted === true
  const isAnyReminderOn = isNotificationOn || reminder.bannerEnabled

  const toggleNotification = async (isEnabled: boolean): Promise<void> => {
    if (!isEnabled) return update({ notificationEnabled: false })
    if (await requestPermission())
      rescheduleReminder({ notificationEnabled: true })
  }

  const toggleBanner = (isEnabled: boolean): void =>
    isEnabled
      ? rescheduleReminder({ bannerEnabled: true })
      : update({ bannerEnabled: false })

  const changeInterval = ([intervalMonths]: number[]): void => {
    if (intervalMonths !== count) rescheduleReminder({ intervalMonths })
  }

  return (
    <>
      <AppText>
        {isAnyReminderOn ? t('intervalText', { count }) : t('description')}
      </AppText>
      <AppSwitch
        disabled={false}
        onToggle={toggleNotification}
        text={t('notificationText')}
        value={isNotificationOn}
      />
      <AppSwitch
        disabled={false}
        onToggle={toggleBanner}
        text={t('bannerText')}
        value={reminder.bannerEnabled}
      />
      {isAnyReminderOn && (
        <StepSlider
          max={BACKUP_REMINDER_INTERVAL_MONTHS_MAX}
          min={BACKUP_REMINDER_INTERVAL_MONTHS_MIN}
          onValuesChange={changeInterval}
          value={count}
        />
      )}
    </>
  )
}

const useBackupReminderState = () => {
  const [reminder, setReminder] = useState<BackupReminderSettings>(
    backupReminderObservable.value
  )

  const update = (changes: Partial<BackupReminderSettings>): void => {
    const updated = { ...reminder, ...changes }
    setReminder(updated)
    saveBackupReminder(updated).catch(console.error)
  }

  const rescheduleReminder = (changes: Partial<BackupReminderSettings>): void =>
    update({ ...changes, startDate: Date.now() })

  return { reminder, update, rescheduleReminder }
}
