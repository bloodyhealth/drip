import React from 'react'
import notifee, {
  AuthorizationStatus,
  NotificationSettings,
} from 'react-native-notify-kit'
import { BackupReminder } from '@/components/settings/reminders/backup-reminder'
import { backupReminderObservable } from '@/storage/backup-storage'
import { BACKUP_REMINDER_INTERVAL_MONTHS_MAX } from '@/config'
import { BackupReminder as BackupReminderSettings } from '@/notifications/types'
import { act, fireEvent, render, screen } from './test-utils'

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}))

jest.mock('@ptomasroos/react-native-multi-slider', () => 'MultiSlider')

const START = 1000
const NOW = 5000

const mockedNotifee = notifee as jest.Mocked<typeof notifee>

const withAuthorization = (authorizationStatus: AuthorizationStatus): void => {
  mockedNotifee.getNotificationSettings.mockResolvedValue({
    authorizationStatus,
  } as NotificationSettings)
}

const createReminder = (
  overrides: Partial<BackupReminderSettings> = {}
): BackupReminderSettings => ({
  notificationEnabled: false,
  bannerEnabled: true,
  intervalMonths: 3,
  startDate: START,
  ...overrides,
})

const flushPromises = () =>
  act(() => new Promise<void>((r) => setTimeout(r, 0)))

const renderBackupReminder = async (
  requestPermission = jest.fn().mockResolvedValue(true)
): Promise<void> => {
  render(<BackupReminder requestPermission={requestPermission} />)
  await flushPromises()
}

const SLIDER_PROPS = { max: BACKUP_REMINDER_INTERVAL_MONTHS_MAX }

const getSlider = () => screen.UNSAFE_getByProps(SLIDER_PROPS)

const getSwitches = () => {
  const [notificationSwitch, bannerSwitch] = screen.getAllByRole('switch')
  return { notificationSwitch, bannerSwitch }
}

describe('BackupReminder settings', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.spyOn(Date, 'now').mockReturnValue(NOW)
    withAuthorization(AuthorizationStatus.AUTHORIZED)
    backupReminderObservable.set(createReminder())
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('shows the notification as off while notifications are not allowed', async () => {
    // Arrange
    withAuthorization(AuthorizationStatus.DENIED)
    backupReminderObservable.set(createReminder({ notificationEnabled: true }))

    // Act
    await renderBackupReminder()

    // Assert
    expect(getSwitches().notificationSwitch.props.value).toBe(false)
  })

  it('restarts the schedule when the notification is turned on', async () => {
    // Arrange
    await renderBackupReminder()

    // Act
    fireEvent(getSwitches().notificationSwitch, 'valueChange', true)
    await flushPromises()

    // Assert
    expect(backupReminderObservable.value).toEqual(
      createReminder({ notificationEnabled: true, startDate: NOW })
    )
  })

  it('keeps the notification off when permission is declined', async () => {
    // Arrange
    await renderBackupReminder(jest.fn().mockResolvedValue(false))

    // Act
    fireEvent(getSwitches().notificationSwitch, 'valueChange', true)
    await flushPromises()

    // Assert
    expect(backupReminderObservable.value.notificationEnabled).toBe(false)
  })

  it('turns the banner off without restarting the schedule', async () => {
    // Arrange
    await renderBackupReminder()

    // Act
    fireEvent(getSwitches().bannerSwitch, 'valueChange', false)
    await flushPromises()

    // Assert
    expect(backupReminderObservable.value).toEqual(
      createReminder({ bannerEnabled: false })
    )
  })

  it('restarts the schedule when the interval changes', async () => {
    // Arrange
    await renderBackupReminder()

    // Act
    fireEvent(getSlider(), 'valuesChange', [5])
    await flushPromises()

    // Assert
    expect(backupReminderObservable.value).toEqual(
      createReminder({ intervalMonths: 5, startDate: NOW })
    )
  })

  it('shows the selected interval and the toggle labels', async () => {
    // Arrange
    backupReminderObservable.set(createReminder({ notificationEnabled: true }))

    // Act
    await renderBackupReminder()

    // Assert
    expect(
      screen.getByText('Get reminded every 3 months to back up your data.')
    ).toBeTruthy()
    expect(screen.getByText('Notification')).toBeTruthy()
    expect(screen.getByText('Banner')).toBeTruthy()
  })

  it('shows the generic description when notification and banner are off', async () => {
    // Arrange
    backupReminderObservable.set(createReminder({ bannerEnabled: false }))

    // Act
    await renderBackupReminder()

    // Assert
    expect(
      screen.getByText('Get reminded regularly to back up your data.')
    ).toBeTruthy()
  })

  it('hides the interval when notification and banner are off', async () => {
    // Arrange
    backupReminderObservable.set(createReminder({ bannerEnabled: false }))

    // Act
    await renderBackupReminder()

    // Assert
    expect(screen.UNSAFE_queryByProps(SLIDER_PROPS)).toBeNull()
  })
})
