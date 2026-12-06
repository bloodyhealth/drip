import notifee, { RepeatFrequency } from 'react-native-notify-kit'
import { updateBackupReminder } from '@/notifications/backup'
import { BackupReminder } from '@/notifications/types'

const NOW = new Date('2025-01-15T08:00:00.000Z').getTime()
const FIRST_DUE = new Date('2025-03-15T17:00:00.000Z').getTime() // 18:00 Berlin

const mockedNotifee = notifee as jest.Mocked<typeof notifee>

const scheduledCalls = () => mockedNotifee.createTriggerNotification.mock.calls

const createReminder = (
  overrides: Partial<BackupReminder> = {}
): BackupReminder => ({
  notificationEnabled: true,
  bannerEnabled: true,
  intervalMonths: 2,
  startDate: NOW,
  ...overrides,
})

describe('updateBackupReminder', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.spyOn(Date, 'now').mockReturnValue(NOW)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('schedules a monthly notification repeating every interval', async () => {
    // Act
    await updateBackupReminder(createReminder())

    // Assert
    const [notification, trigger] = scheduledCalls()[0]
    expect(notification.id).toBe('backup')
    expect(trigger).toMatchObject({
      timestamp: FIRST_DUE,
      repeatFrequency: RepeatFrequency.MONTHLY,
      repeatInterval: 2,
    })
  })

  it.each([
    { label: 'notifications are disabled', notificationEnabled: false },
    { label: 'the reminder has not started', startDate: undefined },
  ])('only cancels when $label', async (overrides) => {
    // Act
    await updateBackupReminder(createReminder(overrides))

    // Assert
    expect(notifee.cancelNotification).toHaveBeenCalledWith('backup')
    expect(notifee.createTriggerNotification).not.toHaveBeenCalled()
  })

  it('only cancels when settings are not loaded yet', async () => {
    // Act
    await updateBackupReminder(undefined)

    // Assert
    expect(notifee.cancelNotification).toHaveBeenCalledWith('backup')
    expect(notifee.createTriggerNotification).not.toHaveBeenCalled()
  })
})
