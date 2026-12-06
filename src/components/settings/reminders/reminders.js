import React from 'react'
import { useTranslation } from 'react-i18next'

import AppPage from '../../common/app-page'
import { Segment } from '../../common/segment'
import TemperatureReminder from './temperature-reminder'
import PeriodReminder from './period-reminder'
import { BackupReminder } from './backup-reminder'

import {
  periodPredictionObservable,
  temperatureTrackingCategoryObservable,
} from '@/storage/local-storage'

import { Alert, Pressable } from 'react-native'
import { usePermissionDialog } from './use-permission-dialog'

const Reminders = () => {
  const { t } = useTranslation(null, {
    keyPrefix: 'sideMenu.settings.reminders',
  })
  const requestPermission = usePermissionDialog()

  const periodReminderDisabledPrompt = () => {
    if (!periodPredictionObservable.value) {
      Alert.alert(
        t('periodReminder.alert.title'),
        t('periodReminder.alert.text')
      )
    }
  }

  const tempReminderDisabledPrompt = () => {
    if (!temperatureTrackingCategoryObservable.value) {
      Alert.alert(
        t('temperatureReminder.alert.title'),
        t('temperatureReminder.alert.text')
      )
    }
  }

  return (
    <AppPage>
      <Pressable onPress={periodReminderDisabledPrompt}>
        <Segment title={t('periodReminder.title')}>
          <PeriodReminder requestPermission={requestPermission} />
        </Segment>
      </Pressable>
      <Pressable onPress={tempReminderDisabledPrompt}>
        <Segment title={t('temperatureReminder.title')}>
          <TemperatureReminder requestPermission={requestPermission} />
        </Segment>
      </Pressable>
      <Segment title={t('backupReminder.title')} last>
        <BackupReminder requestPermission={requestPermission} />
      </Segment>
    </AppPage>
  )
}

export default Reminders
