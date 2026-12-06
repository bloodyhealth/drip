import AsyncStorage from '@react-native-async-storage/async-storage'
import { Alert, AlertButton } from 'react-native'
import { useBackupInfoDialog } from '@/components/helpers/use-backup-info-dialog'
import { backupReminderObservable } from '@/storage/backup-storage'
import { act, renderHook } from './test-utils'

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}))

const mockGetCycleDaysSortedByDate = jest.fn()
jest.mock('@/db', () => ({
  getCycleDaysSortedByDate: () => mockGetCycleDaysSortedByDate(),
}))

const DIALOG_TITLE = 'Back up your data'

const mockedGetItem = jest.mocked(AsyncStorage.getItem)

const withTrackedDays = (count: number): void => {
  mockGetCycleDaysSortedByDate.mockReturnValue({ length: count })
}

const flushPromises = () =>
  act(() => new Promise<void>((r) => setTimeout(r, 0)))

const renderDialogHook = async (navigate = jest.fn()) => {
  renderHook(() => useBackupInfoDialog(navigate))
  await flushPromises()
  return navigate
}

const dialogCalls = (): unknown[][] =>
  jest
    .mocked(Alert.alert)
    .mock.calls.filter(([title]) => title === DIALOG_TITLE)

describe('useBackupInfoDialog', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.spyOn(Alert, 'alert').mockImplementation(() => {})
    mockedGetItem.mockResolvedValue(null)
    withTrackedDays(7)
    backupReminderObservable.set({
      notificationEnabled: false,
      bannerEnabled: true,
      intervalMonths: 3,
    })
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('shows the dialog once enough days are tracked and remembers it', async () => {
    // Act
    await renderDialogHook()

    // Assert
    const [[, text]] = dialogCalls()
    expect(text).toContain('every 3 months')
    expect(AsyncStorage.setItem).toHaveBeenCalledWith('backupInfoSeen', 'true')
  })

  it('does not show the dialog with too few tracked days', async () => {
    // Arrange
    withTrackedDays(6)

    // Act
    await renderDialogHook()

    // Assert
    expect(dialogCalls()).toHaveLength(0)
    expect(AsyncStorage.setItem).not.toHaveBeenCalled()
  })

  it('does not show the dialog again once seen', async () => {
    // Arrange
    mockedGetItem.mockResolvedValue('true')

    // Act
    await renderDialogHook()

    // Assert
    expect(dialogCalls()).toHaveLength(0)
  })

  it('opens data management from the dialog', async () => {
    // Arrange
    const navigate = await renderDialogHook()
    const [, , buttons] = dialogCalls()[0] as [string, string, AlertButton[]]
    const backUpNowButton = buttons.find(({ text }) => text === 'Back up now')

    // Act
    backUpNowButton?.onPress?.()

    // Assert
    expect(navigate).toHaveBeenCalledWith('DataManagement')
  })
})
