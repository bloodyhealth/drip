import React, { useState } from 'react'
import PropTypes from 'prop-types'
import { Alert, KeyboardAvoidingView, StyleSheet, View } from 'react-native'
import { SHA512 } from 'jshashes'

import AppPage from '@/components/common/app-page'
import AppTextInput from '@/components/common/app-text-input'
import Button from './common/button'
import Header from './header'

import { saveEncryptionFlag } from '@/storage/local-storage'
import { deleteDbAndOpenNew, openDb } from '../db'
import { Spacing } from '@/styles'
import { useTranslation } from 'react-i18next'

const PasswordPrompt = ({ enableShowApp }) => {
  const [password, setPassword] = useState(null)

  const { t } = useTranslation(null, { keyPrefix: 'password' })

  const isPasswordEntered = Boolean(password)

  const cancelButton = {
    text: t('forgotPasswordDialog.cancel'),
    style: 'cancel',
  }

  const unlockApp = async () => {
    const hash = new SHA512().hex(password)
    const connected = await openDb(hash)

    if (!connected) {
      Alert.alert(
        t('incorrectPasswordDialog.title'),
        t('incorrectPasswordDialog.text'),
        [
          {
            text: t('incorrectPasswordDialog.tryAgain'),
            onPress: () => setPassword(null),
          },
        ]
      )
      return
    }
    enableShowApp()
  }

  const onDeleteDataConfirmation = async () => {
    await deleteDbAndOpenNew()
    await saveEncryptionFlag(false)
    enableShowApp()
  }

  const onDeleteData = () => {
    Alert.alert(t('deleteDataDialog.title'), t('deleteDataDialog.text'), [
      cancelButton,
      {
        text: t('deleteDataDialog.confirm'),
        onPress: onDeleteDataConfirmation,
      },
    ])
  }

  const onConfirmDeletion = async () => {
    Alert.alert(
      t('forgotPasswordDialog.title'),
      t('forgotPasswordDialog.text'),
      [
        cancelButton,
        {
          text: t('forgotPasswordDialog.confirm'),
          onPress: onDeleteData,
        },
      ]
    )
  }

  return (
    <>
      <Header isStatic />
      <AppPage contentContainerStyle={styles.contentContainer}>
        <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={150}>
          <AppTextInput
            onChangeText={setPassword}
            secureTextEntry
            placeholder={t('unlockApp.placeholder')}
          />
          <View style={styles.containerButtons}>
            <Button
              variant="secondary"
              style={styles.forgotButton}
              onPress={onConfirmDeletion}
            >
              {t('unlockApp.forgotPassword')}
            </Button>
            <Button disabled={!isPasswordEntered} onPress={unlockApp}>
              {t('unlockApp.title')}
            </Button>
          </View>
        </KeyboardAvoidingView>
      </AppPage>
    </>
  )
}

PasswordPrompt.propTypes = {
  enableShowApp: PropTypes.func.isRequired,
}

const styles = StyleSheet.create({
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    marginHorizontal: Spacing.base,
  },
  containerButtons: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: Spacing.base,
    rowGap: Spacing.tiny,
    alignItems: 'flex-start',
  },
})

export default PasswordPrompt
