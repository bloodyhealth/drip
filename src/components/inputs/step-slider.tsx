import React from 'react'
import { View } from 'react-native'
import Slider from '@ptomasroos/react-native-multi-slider'

import SliderLabel from '@/components/inputs/slider-label'
import { styles } from '@/components/inputs/slider-styles'
import { Sizes } from '@/styles'

interface StepSliderProps {
  disabled?: boolean
  max: number
  min: number
  onValuesChange: (values: number[]) => void
  value: number
}

export const StepSlider = ({
  disabled = false,
  max,
  min,
  onValuesChange,
  value,
}: StepSliderProps) => {
  const sliderAccentBackground = disabled
    ? styles.disabledSliderAccentBackground
    : styles.sliderAccentBackground

  const sliderBackground = disabled
    ? styles.disabledSliderBackground
    : styles.sliderBackground

  return (
    <View style={styles.container}>
      <Slider
        customLabel={SliderLabel}
        enableLabel={true}
        markerStyle={styles.marker}
        markerOffsetY={Sizes.tiny}
        max={max}
        min={min}
        onValuesChange={onValuesChange}
        step={1}
        snapped={true}
        trackStyle={styles.slider}
        values={[value]}
        enabledOne={!disabled}
        enabledTwo={false}
        selectedStyle={sliderAccentBackground}
        unselectedStyle={sliderBackground}
      />
    </View>
  )
}
