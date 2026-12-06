import React from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { BackupBanner } from '@/components/backup/backup-banner'
import {
  backupBannerHiddenAtObservable,
  backupReminderObservable,
} from '@/storage/backup-storage'
import { BackupReminder } from '@/notifications/types'
import { fireEvent, render, screen } from './test-utils'

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}))

const START = new Date('2025-01-15T08:00:00.000Z').getTime()
const AFTER_FIRST_DUE = new Date('2025-04-16T08:00:00.000Z').getTime()
const BANNER_TEXT =
  'Your data is only stored on this phone. Tap here to back it up.'

const createReminder = (
  overrides: Partial<BackupReminder> = {}
): BackupReminder => ({
  notificationEnabled: false,
  bannerEnabled: true,
  intervalMonths: 3,
  startDate: START,
  ...overrides,
})

const renderBanner = (onPress = jest.fn()) => {
  render(<BackupBanner onPress={onPress} />)
  return onPress
}

describe('BackupBanner', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.spyOn(Date, 'now').mockReturnValue(AFTER_FIRST_DUE)
    backupReminderObservable.set(createReminder())
    backupBannerHiddenAtObservable.set(0)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('is shown when a reminder is due', () => {
    // Act
    renderBanner()

    // Assert
    expect(screen.getByText(BANNER_TEXT)).toBeTruthy()
  })

  it.each([
    {
      label: 'the banner is disabled',
      setup: () =>
        backupReminderObservable.set(createReminder({ bannerEnabled: false })),
    },
    {
      label: 'it was hidden after the due date',
      setup: () => backupBannerHiddenAtObservable.set(AFTER_FIRST_DUE - 1),
    },
  ])('is not shown when $label', ({ setup }) => {
    // Arrange
    setup()

    // Act
    renderBanner()

    // Assert
    expect(screen.queryByText(BANNER_TEXT)).toBeNull()
  })

  it('navigates when pressed', () => {
    // Arrange
    const onPress = renderBanner()

    // Act
    fireEvent.press(screen.getByText(BANNER_TEXT))

    // Assert
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('hides and remembers when it was closed', () => {
    // Arrange
    renderBanner()

    // Act
    fireEvent.press(screen.getByLabelText('Close'))

    // Assert
    expect(screen.queryByText(BANNER_TEXT)).toBeNull()
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      'backupBannerHiddenAt',
      JSON.stringify(AFTER_FIRST_DUE)
    )
  })
})
