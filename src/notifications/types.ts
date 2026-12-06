export type NavigationActions = {
  setDate: (date: string) => void
  setCurrentPage: (page: string) => void
}

export type TemperatureReminder =
  | { enabled: true; time: string }
  | { enabled: false; time?: string }

export type PeriodReminder = {
  enabled: boolean
}

export interface BackupReminder {
  notificationEnabled: boolean
  bannerEnabled: boolean
  intervalMonths: number
  startDate?: number
}

export type ReminderId = 'period' | 'temperature' | 'backup'
