import Ionicons from '@expo/vector-icons/Ionicons'
import { useState } from 'react'
import { Animated, PanResponder, Text, View } from 'react-native'

export function SlideConfirm({ onConfirm }: { onConfirm: () => void }) {
  const [offset] = useState(() => new Animated.Value(0))
  const [travel, setTravel] = useState(0)
  const reset = () => Animated.timing(offset, { toValue: 0, duration: 150, useNativeDriver: true }).start()
  const drag = PanResponder.create({
    onStartShouldSetPanResponder: () => travel > 0,
    onPanResponderGrant: () => offset.stopAnimation(),
    onPanResponderMove: (_, gesture) => offset.setValue(Math.min(travel, Math.max(0, gesture.dx))),
    onPanResponderRelease: (_, gesture) => {
      if (travel > 0 && gesture.dx >= travel * 0.88) onConfirm()
      else reset()
    },
    onPanResponderTerminate: reset,
  })
  return (
    <View
      accessible
      accessibilityRole="button"
      accessibilityLabel="Continue to wallet"
      accessibilityHint="Opens your wallet to sign the tip record"
      accessibilityActions={[{ name: 'activate' }]}
      onAccessibilityAction={({ nativeEvent }) => {
        if (nativeEvent.actionName === 'activate') onConfirm()
      }}
      onLayout={(e) => setTravel(e.nativeEvent.layout.width - 56)}
      style={{
        backgroundColor: '#dc2c00',
        minHeight: 56,
        paddingVertical: 6,
        paddingHorizontal: 56,
        borderRadius: 32,
        justifyContent: 'center',
      }}
    >
      <Text
        style={{ fontFamily: 'InterMedium', fontSize: 16, letterSpacing: -0.5, textAlign: 'center', color: 'white' }}
      >
        Slide to sign
      </Text>
      <Animated.View
        {...drag.panHandlers}
        style={{
          position: 'absolute',
          left: 4,
          width: 48,
          height: 48,
          backgroundColor: 'white',
          borderRadius: 24,
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ translateX: offset }],
        }}
      >
        <Ionicons name="arrow-forward" color="#dc2c00" size={23} />
      </Animated.View>
    </View>
  )
}
