import cycleModule from '../cycle'

const previousCycleStart = { date: '2026-11-30' }
const currentCycleStart = { date: '2026-12-28' }

const cycleStartsSortedByDate = [currentCycleStart, previousCycleStart]

const freezeLocalTime = (time: string): void => {
  jest.useFakeTimers({ now: new Date(`2026-12-28T${time}`) })
}

describe('getStats', () => {
  afterEach(() => {
    jest.useRealTimers()
  })

  test('uses the local date for the current cycle just after midnight', () => {
    freezeLocalTime('00:30')
    const { getStats } = cycleModule({ cycleStartsSortedByDate })

    const [currentCycle] = getStats()

    expect(currentCycle.cycleLength).toEqual(1)
  })

  test('uses the local date west of UTC late in the evening', () => {
    setTimeZone('America/Vancouver')
    freezeLocalTime('23:30')
    const { getStats } = cycleModule({ cycleStartsSortedByDate })

    const [currentCycle] = getStats()

    expect(currentCycle.cycleLength).toEqual(1)
  })

  test('uses the start of the following cycle for previous cycles', () => {
    freezeLocalTime('12:00')
    const { getStats } = cycleModule({ cycleStartsSortedByDate })

    const [, previousCycle] = getStats()

    expect(previousCycle.cycleLength).toEqual(28)
  })
})

describe('getCycleForDay', () => {
  const cycleStart = { date: '2026-12-02' }
  const cycleDay = { date: '2026-12-28' }
  const cycleDaysSortedByDate = [cycleDay, cycleStart]

  afterEach(() => {
    jest.useRealTimers()
  })

  test('returns the current cycle when it is exactly at the maximum length', () => {
    freezeLocalTime('00:30')
    const { getCycleForDay } = cycleModule({
      cycleDaysSortedByDate,
      cycleStartsSortedByDate: [cycleStart],
      maxCycleLength: 26,
    })

    const result = getCycleForDay(cycleDay.date)

    expect(result).toEqual([cycleDay, cycleStart])
  })

  test('returns null once the local date exceeds the maximum length', () => {
    freezeLocalTime('00:30')
    const { getCycleForDay } = cycleModule({
      cycleDaysSortedByDate,
      cycleStartsSortedByDate: [cycleStart],
      maxCycleLength: 25,
    })

    const result = getCycleForDay(cycleDay.date)

    expect(result).toBeNull()
  })
})
