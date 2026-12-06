import React, { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { useTranslation } from 'react-i18next'

import AppIcon from '@/components/common/app-icon'
import { AppText } from '@/components/common/app-text'
import CloseIcon from '@/components/common/close-icon'

import {
  backupBannerHiddenAtObservable,
  backupReminderObservable,
  hideBackupBanner,
} from '@/storage/backup-storage'
import { isBackupBannerDue } from '@/notifications/backup-schedule'
import { Colors, Spacing } from '@/styles'

interface BackupBannerProps {
  onPress: () => void
}

export const BackupBanner = ({ onPress }: BackupBannerProps) => {
  const { t } = useTranslation()
  const [isVisible, setIsVisible] = useState(isDue)

  if (!isVisible) return null

  const close = (): void => {
    setIsVisible(false)
    hideBackupBanner().catch(console.error)
  }

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={styles.content}
      >
        <AppIcon
          color={Colors.orange}
          name="info-with-circle"
          style={styles.icon}
        />
        <AppText style={styles.text}>{t('labels.home.backupBanner')}</AppText>
      </Pressable>
      <CloseIcon color={Colors.orange} onClose={close} style={styles.close} />
    </View>
  )
}

const isDue = (): boolean => {
  const reminder = backupReminderObservable.value
  if (!reminder) return false

  const hiddenAt = backupBannerHiddenAtObservable.value ?? 0
  return isBackupBannerDue(reminder, hiddenAt, Date.now())
}

const styles = StyleSheet.create({
  close: {
    alignSelf: 'center',
    marginBottom: 0,
  },
  container: {
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 10,
    flexDirection: 'row',
    marginTop: Spacing.small,
    padding: Spacing.base,
  },
  content: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    marginRight: Spacing.small,
  },
  icon: {
    marginRight: Spacing.small,
  },
  text: {
    color: Colors.purple,
    flex: 1,
    marginVertical: 0,
  },
})
