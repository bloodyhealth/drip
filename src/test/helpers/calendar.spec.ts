import { predictionToCalFormat } from '@/components/helpers/calendar'
import { periodPredictionObservable } from '@/local-storage'

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}))

const BORDER_COLOR = '#c3000d'

const createMarking = (borderStyle: string) => ({
  customStyles: {
    container: { borderColor: BORDER_COLOR, borderStyle, borderWidth: 2 },
  },
})

describe('predictionToCalFormat', () => {
  beforeEach(() => {
    periodPredictionObservable.set(true)
  })

  test('should return an empty object when period prediction is disabled', () => {
    periodPredictionObservable.set(false)

    const result = predictionToCalFormat([['2026-01-01']])

    expect(result).toEqual({})
  })

  test('should return an empty object when there are no predicted days', () => {
    const predictedDays: string[][] = []

    const result = predictionToCalFormat(predictedDays)

    expect(result).toEqual({})
  })

  test('should mark the middle day solid and the other days dashed when a predicted cycle has several days', () => {
    const predictedDays = [['2026-01-01', '2026-01-02', '2026-01-03']]

    const result = predictionToCalFormat(predictedDays)

    expect(result).toEqual({
      '2026-01-01': createMarking('dashed'),
      '2026-01-02': createMarking('solid'),
      '2026-01-03': createMarking('dashed'),
    })
  })

  test('should mark the days of every predicted cycle when there are several predicted cycles', () => {
    const predictedDays = [
      ['2026-01-01', '2026-01-02', '2026-01-03'],
      ['2026-01-29', '2026-01-30', '2026-01-31'],
    ]

    const result = predictionToCalFormat(predictedDays)

    expect(result).toEqual({
      '2026-01-01': createMarking('dashed'),
      '2026-01-02': createMarking('solid'),
      '2026-01-03': createMarking('dashed'),
      '2026-01-29': createMarking('dashed'),
      '2026-01-30': createMarking('solid'),
      '2026-01-31': createMarking('dashed'),
    })
  })

  test('should mark the day solid when a predicted cycle has a single day', () => {
    const predictedDays = [['2026-01-01']]

    const result = predictionToCalFormat(predictedDays)

    expect(result).toEqual({ '2026-01-01': createMarking('solid') })
  })
})
