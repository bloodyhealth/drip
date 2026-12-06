import AsyncStorage from '@react-native-async-storage/async-storage'
import notifee, {
  AuthorizationStatus,
  NotificationSettings,
} from 'react-native-notify-kit'
import { backupReminderObservable } from '@/storage/backup-storage'
import i18n from '@/i18n/i18n'
import {
  advanceNoticeDaysObservable,
  periodReminderObservable,
  tempReminderObservable,
} from '@/storage/local-storage'
import {
  refreshReminders,
  setupReminders,
} from '@/notifications/setup-reminders'

const mockStoredBackupReminder = JSON.stringify({
  notificationEnabled: false,
  bannerEnabled: true,
  intervalMonths: 3,
  startDate: 0,
})
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn((key: string) =>
    Promise.resolve(key === 'backupReminder' ? mockStoredBackupReminder : null)
  ),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
  getAllKeys: jest.fn(),
}))

const mockAddListener = jest.fn()
const mockRemoveListener = jest.fn()
jest.mock('@/db', () => ({
  getBleedingDaysSortedByDate: () => ({
    addListener: mockAddListener,
    removeListener: mockRemoveListener,
  }),
}))

// prediction is computed from the db
jest.mock('@/lib/cycle', () => () => ({
  getPredictedMenses: () => [],
}))

const flushPromises = () => new Promise<void>((r) => setTimeout(r, 0))

const mockedNotifee = notifee as jest.Mocked<typeof notifee>

const changeBleedingDays = (changes: Record<string, unknown[]>): void => {
  const [[listener]] = mockAddListener.mock.calls
  listener(undefined, changes)
}

describe('setupReminders', () => {
  let teardown: () => void

  beforeEach(() => {
    jest.clearAllMocks()
    periodReminderObservable.set({ enabled: true })
    teardown = setupReminders()
  })

  afterEach(() => {
    teardown()
  })

  it.each([
    {
      input: 'period reminder',
      change: () => periodReminderObservable.set({ enabled: false }),
    },
    {
      input: 'advance notice days',
      change: () => advanceNoticeDaysObservable.set(4),
    },
  ])(
    'triggers a period reminder update when $input changes',
    async ({ change }) => {
      // Act
      change()
      await flushPromises()

      // Assert
      expect(notifee.cancelNotification).toHaveBeenCalledWith('period')
    }
  )

  it('triggers a period reminder update when bleeding days change', async () => {
    // Act
    changeBleedingDays({ insertions: [1], modifications: [], deletions: [] })
    await flushPromises()

    // Assert
    expect(notifee.cancelNotification).toHaveBeenCalledWith('period')
  })

  it('ignores bleeding day events without changes', async () => {
    // Act
    changeBleedingDays({ insertions: [], modifications: [], deletions: [] })
    await flushPromises()

    // Assert
    expect(notifee.cancelNotification).not.toHaveBeenCalled()
  })

  it('triggers a backup reminder update when it changes', async () => {
    // Act
    backupReminderObservable.set({
      notificationEnabled: false,
      bannerEnabled: true,
      intervalMonths: 2,
    })
    await flushPromises()

    // Assert
    expect(notifee.cancelNotification).toHaveBeenCalledWith('backup')
  })

  it('triggers a temperature reminder update when it changes', async () => {
    // Act
    tempReminderObservable.set({ enabled: false })
    await flushPromises()

    // Assert
    expect(notifee.cancelNotification).toHaveBeenCalledWith('temperature')
  })

  it('refreshes both reminders when the app language changes', async () => {
    // Act
    await i18n.changeLanguage('de-DE')
    await flushPromises()

    // Assert
    expect(notifee.cancelNotification).toHaveBeenCalledWith('period')
    expect(notifee.cancelNotification).toHaveBeenCalledWith('temperature')

    await i18n.changeLanguage('en-US')
  })

  it('stops listening after teardown', async () => {
    // Act
    teardown()
    periodReminderObservable.set({ enabled: false })
    tempReminderObservable.set({ enabled: false })
    await i18n.changeLanguage('de-DE')
    await flushPromises()

    // Assert
    expect(mockRemoveListener).toHaveBeenCalledTimes(1)
    expect(notifee.cancelNotification).not.toHaveBeenCalled()

    await i18n.changeLanguage('en-US')
  })
})

describe('refreshReminders', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('updates both reminders with their current settings', async () => {
    // Arrange
    periodReminderObservable.set({ enabled: true })
    tempReminderObservable.set({ enabled: false })

    // Act
    refreshReminders()
    await flushPromises()

    // Assert
    expect(notifee.cancelNotification).toHaveBeenCalledWith('period')
    expect(notifee.cancelNotification).toHaveBeenCalledWith('temperature')
  })

  it('only cancels reminders whose settings are not loaded yet', async () => {
    // Arrange
    const consoleError = jest.spyOn(console, 'error').mockImplementation()
    periodReminderObservable.set(undefined)
    tempReminderObservable.set(undefined)
    backupReminderObservable.set(undefined)

    // Act
    refreshReminders()
    await flushPromises()

    // Assert
    expect(consoleError).not.toHaveBeenCalled()
    expect(notifee.cancelNotification).toHaveBeenCalledWith('period')
    expect(notifee.cancelNotification).toHaveBeenCalledWith('temperature')
    expect(notifee.cancelNotification).toHaveBeenCalledWith('backup')
    expect(notifee.createTriggerNotification).not.toHaveBeenCalled()

    consoleError.mockRestore()
  })
})

describe('setupReminders on first start', () => {
  const NOW = new Date('2025-01-15T08:00:00.000Z').getTime()

  const setupWithoutStoredBackupReminder = async (
    authorizationStatus: AuthorizationStatus
  ): Promise<() => void> => {
    jest.mocked(AsyncStorage.getItem).mockResolvedValueOnce(null)
    mockedNotifee.getNotificationSettings.mockResolvedValue({
      authorizationStatus,
    } as NotificationSettings)
    const teardown = setupReminders()
    await flushPromises()
    return teardown
  }

  beforeEach(() => {
    jest.clearAllMocks()
    jest.spyOn(Date, 'now').mockReturnValue(NOW)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it.each([
    { status: AuthorizationStatus.AUTHORIZED, notificationEnabled: true },
    { status: AuthorizationStatus.DENIED, notificationEnabled: false },
  ])(
    'starts the backup reminder today with notifications $notificationEnabled',
    async ({ status, notificationEnabled }) => {
      // Act
      const teardown = await setupWithoutStoredBackupReminder(status)

      // Assert
      expect(backupReminderObservable.value).toEqual({
        notificationEnabled,
        bannerEnabled: true,
        intervalMonths: 3,
        startDate: NOW,
      })
      expect(notifee.requestPermission).not.toHaveBeenCalled()

      teardown()
    }
  )
})
