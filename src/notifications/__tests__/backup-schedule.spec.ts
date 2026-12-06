import {
  getLastBackupDueDate,
  getNextBackupDueDate,
  isBackupBannerDue,
} from '@/notifications/backup-schedule'
import { BackupReminder } from '@/notifications/types'

const START = new Date('2025-01-15T08:00:00.000Z').getTime() // 09:00 Berlin
const FIRST_DUE = new Date('2025-04-15T16:00:00.000Z').getTime() // 18:00 Berlin
const SECOND_DUE = new Date('2025-07-15T16:00:00.000Z').getTime()

const createReminder = (
  overrides: Partial<BackupReminder> = {}
): BackupReminder => ({
  notificationEnabled: true,
  bannerEnabled: true,
  intervalMonths: 3,
  startDate: START,
  ...overrides,
})

describe('getNextBackupDueDate', () => {
  it.each([
    { now: START, expected: FIRST_DUE, label: 'one interval after start' },
    { now: FIRST_DUE - 1, expected: FIRST_DUE, label: 'the upcoming due date' },
    { now: FIRST_DUE, expected: SECOND_DUE, label: 'the following due date' },
  ])('returns $label', ({ now, expected }) => {
    // Act
    const nextDueDate = getNextBackupDueDate(createReminder(), now)

    // Assert
    expect(nextDueDate).toBe(expected)
  })

  it('returns nothing without a start date', () => {
    // Act
    const nextDueDate = getNextBackupDueDate(
      createReminder({ startDate: undefined }),
      START
    )

    // Assert
    expect(nextDueDate).toBeUndefined()
  })
})

describe('getLastBackupDueDate', () => {
  it.each([
    { now: FIRST_DUE - 1, expected: undefined, label: 'nothing before' },
    { now: FIRST_DUE, expected: FIRST_DUE, label: 'the first due date at' },
    { now: SECOND_DUE + 1, expected: SECOND_DUE, label: 'the latest due date' },
  ])('returns $label the first due date', ({ now, expected }) => {
    // Act
    const lastDueDate = getLastBackupDueDate(createReminder(), now)

    // Assert
    expect(lastDueDate).toBe(expected)
  })
})

describe('isBackupBannerDue', () => {
  it.each([
    { hiddenAt: 0, now: FIRST_DUE - 1, expected: false, label: 'before due' },
    { hiddenAt: 0, now: FIRST_DUE, expected: true, label: 'once due' },
    {
      hiddenAt: FIRST_DUE + 1,
      now: FIRST_DUE + 2,
      expected: false,
      label: 'after being hidden',
    },
    {
      hiddenAt: FIRST_DUE + 1,
      now: SECOND_DUE,
      expected: true,
      label: 'again at the next due date',
    },
  ])('is $expected $label', ({ hiddenAt, now, expected }) => {
    // Act
    const isDue = isBackupBannerDue(createReminder(), hiddenAt, now)

    // Assert
    expect(isDue).toBe(expected)
  })

  it('is false when the banner is disabled', () => {
    // Act
    const isDue = isBackupBannerDue(
      createReminder({ bannerEnabled: false }),
      0,
      SECOND_DUE
    )

    // Assert
    expect(isDue).toBe(false)
  })
})
