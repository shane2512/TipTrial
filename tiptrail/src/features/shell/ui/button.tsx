import { Pressable, Text, type PressableProps } from 'react-native'

type Props = Omit<PressableProps, 'children'> & { children: React.ReactNode } & {
  variant?: 'primary' | 'secondary' | 'danger'
  isDisabled?: boolean
}

export function Button({ children, variant = 'primary', isDisabled, accessibilityState, ...props }: Props) {
  const choice = accessibilityState?.selected !== undefined
  const primary = variant === 'primary'
  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      disabled={isDisabled}
      accessibilityState={{ ...accessibilityState, disabled: isDisabled }}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',

        minHeight: choice ? 48 : 54,
        borderRadius: 32,
        paddingVertical: 4,
        paddingLeft: choice ? 14 : 20,
        paddingRight: choice ? 14 : 20,
        flexGrow: choice ? 1 : 0,
        borderWidth: 1,
        borderColor: primary ? '#e72e00' : '#484848',
        backgroundColor: primary ? '#dc2c00' : '#202020',
        opacity: isDisabled ? 0.48 : pressed ? 0.72 : 1,
      })}
    >
      <Text
        style={{
          textAlign: 'center',
          flexShrink: 1,
          fontFamily: 'InterMedium',
          fontSize: 16,
          letterSpacing: -0.55,
          color: variant === 'danger' ? '#ff977d' : 'white',
        }}
      >
        {children}
      </Text>
    </Pressable>
  )
}
