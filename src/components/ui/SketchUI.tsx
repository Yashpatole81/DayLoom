// Reusable Hand-Drawn UI Primitives with Reanimated spring micro-interactions
import React, { useEffect } from 'react';
import { Pressable, Text, TextInput, View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { COLORS, FONTS, MOTION, sketchShadow } from '@/theme/tokens';
import type { Category } from '@/types';
import { SketchIcon, type SketchIconName } from '@/components/doodles/SketchIcons';

const SPRING_CONFIG = { damping: 14, stiffness: 280 };

export function SketchCard({
  children,
  bg = COLORS.surface,
  className = '',
  style,
}: {
  children: React.ReactNode;
  bg?: string;
  className?: string;
  style?: ViewStyle;
}) {
  return (
    <View
      className={`rounded-[20px] border-[1.8px] border-ink-border p-4 ${className}`}
      style={[{ backgroundColor: bg }, sketchShadow(2, 3, 0.14), style]}
    >
      {children}
    </View>
  );
}

export function SketchCheckbox({ checked, onPress, size = 22 }: { checked: boolean; onPress: () => void; size?: number }) {
  const reduced = useReducedMotion();
  const scale = useSharedValue(1);
  const handlePress = () => {
    if (!reduced) {
      scale.value = 0.84;
      scale.value = withSpring(1, SPRING_CONFIG);
    }
    onPress();
  };
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable onPress={handlePress} hitSlop={8}>
      <Animated.View
        style={[
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: 1.8,
            borderColor: COLORS.border,
            backgroundColor: checked ? COLORS.border : COLORS.surface,
            alignItems: 'center',
            justifyContent: 'center',
          },
          animStyle,
        ]}
      >
        {checked && <SketchIcon name="check" size={Math.round(size * 0.58)} color={COLORS.surface} strokeWidth={2.4} />}
      </Animated.View>
    </Pressable>
  );
}

export function SketchButton({
  label,
  onPress,
  variant = 'primary',
  icon,
  className = '',
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'peach' | 'secondary' | 'sage' | 'lime' | 'pink';
  icon?: SketchIconName;
  className?: string;
}) {
  const scale = useSharedValue(1);
  const bgMap = {
    primary: COLORS.border,
    peach: COLORS.peach,
    secondary: COLORS.surface,
    sage: COLORS.sageSoft,
    lime: COLORS.lime,
    pink: COLORS.pink,
  };
  const fg = variant === 'primary' ? COLORS.surface : COLORS.text;
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      onPressIn={() => { scale.value = withTiming(MOTION.pressScale, { duration: MOTION.pressDuration, easing: MOTION.easeOut }); }}
      onPressOut={() => { scale.value = withTiming(1, { duration: MOTION.pressDuration, easing: MOTION.easeOut }); }}
      onPress={onPress}
      className={className}
    >
      <Animated.View
        style={[
          {
            height: 48,
            borderRadius: 18,
            backgroundColor: bgMap[variant],
            borderWidth: 2,
            borderColor: COLORS.border,
            paddingHorizontal: 16,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          },
          sketchShadow(2, 2, 0.16),
          animStyle,
        ]}
      >
        {icon && <SketchIcon name={icon} size={17} color={fg} strokeWidth={2.2} />}
        <Text style={{ fontFamily: FONTS.sansBold, fontSize: 14.5, color: fg }}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

const TAG_MAP: Record<Category | 'overdue', { bg: string; fg: string; label: string }> = {
  work: { bg: COLORS.blueSoft, fg: COLORS.blueInk, label: 'Work' },
  study: { bg: COLORS.lavenderSoft, fg: COLORS.lavenderInk, label: 'Study' },
  personal: { bg: COLORS.sageSoft, fg: COLORS.sageInk, label: 'Personal' },
  health: { bg: COLORS.peachSoft, fg: COLORS.peachInk, label: 'Health' },
  overdue: { bg: COLORS.pinkSoft, fg: COLORS.pinkInk, label: 'Overdue' },
};

export function TagPill({ variant, labelOverride }: { variant: Category | 'overdue'; labelOverride?: string }) {
  const c = TAG_MAP[variant];
  return (
    <View style={{ height: 21, paddingHorizontal: 8, borderRadius: 10, backgroundColor: c.bg, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: FONTS.sansSemi, fontSize: 10, color: c.fg }}>{labelOverride ?? c.label}</Text>
    </View>
  );
}

export function StickyNote({ title, subtitle, bg = COLORS.peachSoft, rotate = '-1deg' }: { title: string; subtitle?: string; bg?: string; rotate?: string }) {
  return (
    <View
      style={[
        {
          backgroundColor: bg,
          borderRadius: 16,
          borderWidth: 1.7,
          borderColor: COLORS.border,
          paddingHorizontal: 14,
          paddingVertical: 12,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          transform: [{ rotate }],
        },
        sketchShadow(2, 4, 0.14),
      ]}
    >
      <SketchIcon name="star" size={24} fill={COLORS.yellow} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: FONTS.hand, fontSize: 21, color: COLORS.text, lineHeight: 23 }}>{title}</Text>
        {subtitle && <Text style={{ fontFamily: FONTS.sketch, fontSize: 13, color: COLORS.peachInk }}>{subtitle}</Text>}
      </View>
    </View>
  );
}

export function SketchProgressBar({ percent, color = COLORS.border, height = 12 }: { percent: number; color?: string; height?: number }) {
  const reduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, percent));
  const widthPct = useSharedValue(clamped);
  useEffect(() => {
    widthPct.value = reduced ? clamped : withTiming(clamped, { duration: 300, easing: MOTION.easeOut });
  }, [clamped, reduced, widthPct]);
  const fillStyle = useAnimatedStyle(() => ({ width: `${widthPct.value}%` }));
  return (
    <View style={{ width: '100%', height, borderRadius: 99, backgroundColor: COLORS.surfaceAlt, borderWidth: 1.5, borderColor: COLORS.border, padding: 2 }}>
      <Animated.View style={[{ height: height - 6, borderRadius: 99, backgroundColor: color }, fillStyle]} />
    </View>
  );
}

export function FloatingQuickAdd({ onPress }: { onPress: () => void }) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      onPressIn={() => { scale.value = withTiming(MOTION.pressScale, { duration: MOTION.pressDuration, easing: MOTION.easeOut }); }}
      onPressOut={() => { scale.value = withTiming(1, { duration: MOTION.pressDuration, easing: MOTION.easeOut }); }}
      onPress={onPress}
      style={{ position: 'absolute', right: 18, bottom: 18, zIndex: 20 }}
    >
      <Animated.View style={[{ width: 54, height: 54, borderRadius: 27, backgroundColor: COLORS.peach, borderWidth: 2.2, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' }, sketchShadow(2, 3, 0.2), animStyle]}>
        <SketchIcon name="plus" size={24} color={COLORS.text} strokeWidth={2.5} />
      </Animated.View>
    </Pressable>
  );
}

export function SketchSearchBar({ value, onChangeText, placeholder = 'Search tasks...' }: { value: string; onChangeText: (text: string) => void; placeholder?: string }) {
  return (
    <View style={{ height: 42, borderRadius: 21, backgroundColor: COLORS.surface, borderWidth: 1.5, borderColor: COLORS.border, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <SketchIcon name="search" size={17} color={COLORS.textSec} />
      <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={COLORS.textMuted} style={{ flex: 1, fontFamily: FONTS.sans, fontSize: 13.5, color: COLORS.text }} />
    </View>
  );
}
