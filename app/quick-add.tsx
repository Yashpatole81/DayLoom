// Screen 08 — Compact Quick Add Action Sheet with Gesture.Pan() drag-to-dismiss spring
import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  ReduceMotion,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { COLORS, FONTS, MOTION, sketchShadow } from '@/theme/tokens';
import { SketchIcon, type SketchIconName } from '@/components/doodles/SketchIcons';

const SHEET_OPTIONS: readonly {
  title: string;
  desc: string;
  bg: string;
  badgeBg: string;
  icon: SketchIconName;
  route: '/create-task' | '/create-habit' | '/create-event';
}[] = [
  { title: 'Create Task', desc: 'Shows in Today & Plan task list', bg: COLORS.lavenderBrightSoft, badgeBg: COLORS.lavenderBright, icon: 'tasks', route: '/create-task' },
  { title: 'Create Habit', desc: 'Track streaks in Today & Progress', bg: COLORS.limeSoft, badgeBg: COLORS.lime, icon: 'habits', route: '/create-habit' },
  { title: 'Create Event', desc: 'Block time on your daily schedule', bg: COLORS.pinkBrightSoft, badgeBg: COLORS.pinkBright, icon: 'planner', route: '/create-event' },
];

export default function QuickAddScreen() {
  const router = useRouter();
  const reduced = useReducedMotion();
  const translateY = useSharedValue(reduced ? 0 : 120);
  const scrimOpacity = useSharedValue(0);

  const dismiss = () => {
    router.back();
  };

  useEffect(() => {
    scrimOpacity.value = withTiming(1, { duration: 180, easing: MOTION.easeOut });
    translateY.value = reduced ? 0 : withSpring(0, { ...MOTION.springSheet, reduceMotion: ReduceMotion.System });
  }, [reduced, scrimOpacity, translateY]);

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      // Rubber-band upward drag instead of a hard stop
      translateY.value = e.translationY > 0 ? e.translationY : e.translationY * 0.16;
    })
    .onEnd((e) => {
      // Velocity OR distance dismissal threshold
      if (e.velocityY > 520 || e.translationY > 92) {
        scrimOpacity.value = withTiming(0, { duration: 150, easing: MOTION.easeOut });
        translateY.value = withTiming(360, { duration: 180, easing: MOTION.easeOut }, (done) => {
          if (done) runOnJS(dismiss)();
        });
      } else {
        translateY.value = withSpring(0, { ...MOTION.springSnap, velocity: e.velocityY });
      }
    });

  const scrimStyle = useAnimatedStyle(() => ({ opacity: scrimOpacity.value }));
  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));

  return (
    <Animated.View style={[{ flex: 1, backgroundColor: COLORS.scrim, justifyContent: 'flex-end', alignItems: 'center' }, scrimStyle]}>
      <Pressable style={{ flex: 1, width: '100%' }} onPress={dismiss} accessibilityLabel="Close Quick Add" />
      <GestureDetector gesture={pan}>
        <Animated.View
          style={[
            {
              width: '100%',
              maxWidth: 460,
              backgroundColor: COLORS.surface,
              borderTopLeftRadius: 30,
              borderTopRightRadius: 30,
              borderWidth: 2.2,
              borderBottomWidth: 0,
              borderColor: COLORS.border,
              padding: 20,
              paddingBottom: 30,
              gap: 13,
            },
            sheetStyle,
          ]}
        >
          <View style={{ alignItems: 'center', paddingVertical: 2 }}>
            <View style={{ width: 46, height: 5, borderRadius: 3, backgroundColor: COLORS.borderSoft }} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View>
              <Text style={{ fontFamily: FONTS.hand, fontSize: 30, color: COLORS.text, lineHeight: 32 }}>Quick Add</Text>
              <Text style={{ fontFamily: FONTS.sans, fontSize: 12.5, color: COLORS.textSec }}>Pick what you want to add today</Text>
            </View>
            <Pressable
              onPress={dismiss}
              hitSlop={10}
              style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.surfaceAlt, borderWidth: 1.6, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' }}
            >
              <SketchIcon name="x" size={16} />
            </Pressable>
          </View>

          {SHEET_OPTIONS.map((opt) => (
            <Pressable
              key={opt.title}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                router.replace(opt.route);
              }}
              style={[
                {
                  minHeight: 74,
                  borderRadius: 20,
                  backgroundColor: opt.bg,
                  borderWidth: 1.9,
                  borderColor: COLORS.border,
                  paddingHorizontal: 14,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                },
                sketchShadow(2, 3, 0.12),
              ]}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 13, flex: 1 }}>
                <View style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: opt.badgeBg, borderWidth: 1.7, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' }}>
                  <SketchIcon name={opt.icon} size={21} color={COLORS.text} strokeWidth={2.2} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: FONTS.sansBold, fontSize: 15.5, color: COLORS.text }}>{opt.title}</Text>
                  <Text style={{ fontFamily: FONTS.sans, fontSize: 11.5, color: COLORS.textSec }}>{opt.desc}</Text>
                </View>
              </View>
              <SketchIcon name="chevronRight" size={18} />
            </Pressable>
          ))}
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}
