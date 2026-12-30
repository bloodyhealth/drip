import { LocalDate } from '@js-joda/core'
import { TFunction } from 'i18next'
import { TextStyle } from 'react-native'
import { LocaleConfig } from 'react-native-calendars'
import { MarkedDates, Theme } from 'react-native-calendars/src/types'

import { Colors, Fonts, Sizes } from '../../styles'
import { getMonthNames, getWeekdayNames } from './format-date'
import { periodPredictionObservable } from '../../local-storage'
import i18n from '../../i18n/i18n'

type Marking = MarkedDates[string]

export interface BleedingDay {
  date: string
  bleeding: { value: number }
}

const { shades } = Colors.iconColors.bleeding
const todayTextColorOnBleeding = [
  Colors.purple,
  Colors.purple,
  Colors.white,
  Colors.white,
]

const setCalendarLocale = (language: string, t: TFunction) => {
  LocaleConfig.locales[language] = {
    monthNames: getMonthNames('long'),
    monthNamesShort: getMonthNames('short'),
    dayNames: getWeekdayNames('long'),
    dayNamesShort: getWeekdayNames('short'),
    today: t('cycleDay.today'),
  }
  LocaleConfig.defaultLocale = language
}

export const syncCalendarLocaleWithLanguage = () => {
  const onLanguageChanged = (language: string) =>
    setCalendarLocale(language, i18n.t)
  i18n.on('languageChanged', onLanguageChanged)
  return () => i18n.off('languageChanged', onLanguageChanged)
}

export const toCalFormat = (
  bleedingDaysSortedByDate: readonly BleedingDay[]
): MarkedDates => {
  const todayDateString = LocalDate.now().toString()

  const markedBleedingDays = bleedingDaysSortedByDate.map(
    (day): [string, Marking] => [
      day.date,
      {
        customStyles: {
          container: {
            backgroundColor: shades[day.bleeding.value],
          },
          text: {
            color: Colors.turquoiseLight,
            ...(day.date === todayDateString && {
              ...Fonts.bold,
              color: todayTextColorOnBleeding[day.bleeding.value],
            }),
          },
        },
      },
    ]
  )

  return Object.fromEntries(markedBleedingDays)
}

export const predictionToCalFormat = (
  predictedDays: readonly string[][]
): MarkedDates => {
  if (!periodPredictionObservable.value) return {}
  if (!predictedDays.length) return {}
  const middleIndex = (predictedDays[0].length - 1) / 2
  const markedPredictedDays = predictedDays.flatMap((setOfDays) =>
    setOfDays.map((day, i): [string, Marking] => [
      day,
      {
        customStyles: {
          container: {
            borderColor: shades[3],
            borderStyle: i === middleIndex ? 'solid' : 'dashed',
            borderWidth: 2,
          },
        },
      },
    ])
  )

  return Object.fromEntries(markedPredictedDays)
}

export const todayToCalFormat = (): MarkedDates => {
  const todayDateString = LocalDate.now().toString()
  return {
    [todayDateString]: {
      customStyles: {
        text: styles.calendarToday,
      },
    },
  }
}

const styles = {
  calendarToday: {
    ...Fonts.bold,
    color: Colors.purple,
  },
} satisfies Record<string, TextStyle>

export const calendarTheme = {
  calendarBackground: Colors.turquoiseLight,
  dayTextColor: Colors.greyDark,
  monthTextColor: Colors.purple,
  textDayFontFamily: Fonts.main.fontFamily,
  textMonthFontFamily: Fonts.bold.fontFamily,
  textMonthFontWeight: Fonts.bold.fontWeight,
  textDayHeaderFontFamily: Fonts.bold.fontFamily,
  textDayHeaderFontWeight: Fonts.bold.fontWeight,
  textDayFontSize: Sizes.small,
  textDayFontWeight: Fonts.main.fontWeight,
  textMonthFontSize: Sizes.subtitle,
  textDayHeaderFontSize: Sizes.small,
  textSectionTitleColor: Colors.orange,
} satisfies Theme
