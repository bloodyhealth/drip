import React from 'react'
import PropTypes from 'prop-types'

import { StepSlider } from '@/components/inputs/step-slider'
import {
  ADVANCE_PERIOD_NOTICE_DAYS_MIN,
  ADVANCE_PERIOD_NOTICE_DAYS_MAX,
} from '../../../config'

const AdvanceNoticeDaysSlider = ({
  disabled,
  advanceNoticeDays,
  onAdvanceNoticeDaysChange,
}) => {
  return (
    <StepSlider
      disabled={disabled}
      max={ADVANCE_PERIOD_NOTICE_DAYS_MAX}
      min={ADVANCE_PERIOD_NOTICE_DAYS_MIN}
      onValuesChange={onAdvanceNoticeDaysChange}
      value={advanceNoticeDays}
    />
  )
}

export default AdvanceNoticeDaysSlider

AdvanceNoticeDaysSlider.propTypes = {
  disabled: PropTypes.bool,
  advanceNoticeDays: PropTypes.number,
  onAdvanceNoticeDaysChange: PropTypes.func,
}
