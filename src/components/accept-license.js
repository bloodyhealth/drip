import React from 'react'
import PropTypes from 'prop-types'
import { BackHandler, StyleSheet, View } from 'react-native'
import { useTranslation } from 'react-i18next'

import License from './settings/license'
import Button from './common/button'

import { saveLicenseFlag } from '@/storage/local-storage'

import { Containers } from '../styles'

export default function AcceptLicense({ setLicense }) {
  const onAcceptLicense = async () => {
    await saveLicenseFlag()
    setLicense()
  }

  const { t } = useTranslation()

  return (
    <License>
      <View style={styles.container}>
        <Button
          variant="secondary"
          onPress={BackHandler.exitApp}
          testID="licenseCancelButton"
        >
          {t('shared.cancel')}
        </Button>
        <Button onPress={onAcceptLicense} testID="licenseOkButton">
          {t('shared.ok')}
        </Button>
      </View>
    </License>
  )
}

AcceptLicense.propTypes = {
  setLicense: PropTypes.func.isRequired,
}

const styles = StyleSheet.create({
  container: {
    ...Containers.rowContainer,
  },
})
