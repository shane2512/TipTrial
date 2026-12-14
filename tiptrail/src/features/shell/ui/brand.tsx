import { Image, View } from 'react-native'
import { useReducedMotion } from 'react-native-reanimated'
import Svg, { Circle, Defs, Path, Pattern, Rect } from 'react-native-svg'

export function Mark() {
  return (
    <Svg width={34} height={32} viewBox="0 0 36 32">
      <Path d="M3 5H33M8 13H28M18 13V28" stroke="white" strokeWidth={5} strokeLinecap="round" />
    </Svg>
  )
}

export function Wordmark() {
  return (
    <View accessible accessibilityLabel="TipTrail" style={{ aspectRatio: 1214 / 275, width: '100%' }}>
      <Svg width="100%" height="100%" viewBox="0 0 1214 275">
        <Path
          d="M0 47H172M86 47V239 M199 37V239 M239 239V47H320C410 47 410 159 320 159H239 M404 47H576M490 47V239 M601 239V47H683C771 47 771 152 683 152H601M682 152L753 234 M777 235L856 47H867L946 235M800 176H923 M979 37V239 M1021 37V229H1214"
          fill="none"
          stroke="white"
          strokeWidth={19}
        />
      </Svg>
    </View>
  )
}

export function Arc() {
  const reduce = useReducedMotion()
  return (
    <View style={{ width: '100%', aspectRatio: 640 / 394 }}>
      <Image
        accessible={false}
        style={{ width: '100%', height: '100%' }}
        resizeMode="contain"
        source={
          reduce ? require('../../../../assets/images/arc-still.png') : require('../../../../assets/images/arc.gif')
        }
      />
    </View>
  )
}

export function Matrix({ compact = false }: { compact?: boolean }) {
  return (
    <Svg width={compact ? 78 : 108} height={56} viewBox="0 0 108 56">
      <Defs>
        <Pattern id="dots" patternUnits="userSpaceOnUse" width={5} height={5}>
          <Circle cx={2.5} cy={2.5} r={1.65} fill="white" />
        </Pattern>
      </Defs>
      <Rect width="108" height="56" fill="url(#dots)" opacity={0.14} />
      {[15, 25, 20, 30, 40, 25, 45, 50, 35, 40, 55].map((h, i) => (
        <Rect key={i} x={i * 10} y={55 - h} width={6} height={h} fill="url(#dots)" />
      ))}
    </Svg>
  )
}
