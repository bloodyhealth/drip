const ReactNativeEnvironment = require('react-native/jest/react-native-env')

const DEFAULT_TIME_ZONE = 'Europe/Berlin'

module.exports = class TimeZoneEnvironment extends ReactNativeEnvironment {
  async setup() {
    await super.setup()
    setProcessTimeZone(DEFAULT_TIME_ZONE)
    this.global.setTimeZone = setProcessTimeZone
  }

  handleTestEvent(event) {
    if (event.name === 'test_done') setProcessTimeZone(DEFAULT_TIME_ZONE)
  }
}

function setProcessTimeZone(timeZone) {
  process.env.TZ = timeZone
}
