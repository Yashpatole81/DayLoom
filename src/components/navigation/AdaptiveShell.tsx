// Adaptive Navigation Chrome: 3-Tab Floating Pill + Separate Floating '+' Quick Add (Mobile) & Sidebar (Web)
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { COLORS, FONTS, MOTION, sketchShadow } from '@/theme/tokens';
import { BrandRays, SketchIcon, type SketchIconName } from '@/components/doodles/SketchIcons';
import { SketchButton } from '@/components/ui/SketchUI';
import { HabitCharacter, getCharacterMeta } from '@/components/doodles/AnimatedCharacters';
import { getInitials, useDayloomStore } from '@/store/useDayloomStore';

interface NavItem {
  readonly href: '/(tabs)' | '/(tabs)/plan' | '/(tabs)/progress';
  readonly match: string;
  readonly label: string;
  readonly icon: SketchIconName;
}

const NAV_ITEMS: readonly NavItem[] = [
  { href: '/(tabs)', match: '/', label: 'Today', icon: 'home' },
  { href: '/(tabs)/plan', match: '/plan', label: 'Plan', icon: 'planner' },
  { href: '/(tabs)/progress', match: '/progress', label: 'Progress', icon: 'insights' },
];

function isRouteActive(pathname: string, match: string): boolean {
  if (match === '/') return pathname === '/' || pathname === '/index';
  return pathname.startsWith(match);
}

export function MobileTabBar() {
  const pathname = usePathname();
  const router = useRouter();
  const fabScale = useSharedValue(1);
  const fabAnimStyle = useAnimatedStyle(() => ({ transform: [{ scale: fabScale.value }] }));

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 14,
        paddingHorizontal: 18,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
      }}
    >
      <View
        style={[
          {
            flex: 1,
            height: 60,
            borderRadius: 999,
            backgroundColor: COLORS.surface,
            borderWidth: 2,
            borderColor: COLORS.border,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 7,
          },
          sketchShadow(0, 4, 0.16),
        ]}
      >
        {NAV_ITEMS.map((item) => {
          const isActive = isRouteActive(pathname, item.match);
          return (
            <Pressable
              key={item.href}
              onPress={() => {
                if (!isActive) {
                  Haptics.selectionAsync().catch(() => {});
                  router.replace(item.href);
                }
              }}
              hitSlop={4}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              style={{
                flex: 1,
                height: 44,
                borderRadius: 999,
                backgroundColor: isActive ? COLORS.text : 'transparent',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <SketchIcon name={item.icon} size={18} color={isActive ? COLORS.lime : COLORS.textSec} strokeWidth={isActive ? 2.2 : 1.8} />
              <Text style={{ fontFamily: isActive ? FONTS.sansBold : FONTS.sansMedium, fontSize: 12.5, color: isActive ? COLORS.white : COLORS.textSec }}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Quick Add"
        hitSlop={6}
        onPressIn={() => {
          fabScale.value = withTiming(MOTION.pressScale, { duration: MOTION.pressDuration, easing: MOTION.easeOut });
        }}
        onPressOut={() => {
          fabScale.value = withTiming(1, { duration: MOTION.pressDuration, easing: MOTION.easeOut });
        }}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          router.push('/quick-add');
        }}
      >
        <Animated.View
          style={[
            {
              width: 58,
              height: 58,
              borderRadius: 29,
              backgroundColor: COLORS.lime,
              borderWidth: 2.2,
              borderColor: COLORS.border,
              alignItems: 'center',
              justifyContent: 'center',
            },
            sketchShadow(2, 4, 0.22),
            fabAnimStyle,
          ]}
        >
          <SketchIcon name="plus" size={24} color={COLORS.text} strokeWidth={2.8} />
        </Animated.View>
      </Pressable>
    </View>
  );
}

export function WebSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const profile = useDayloomStore((s) => s.profile);
  const tasks = useDayloomStore((s) => s.tasks);
  const habits = useDayloomStore((s) => s.habits);
  const activeTaskCount = tasks.filter((t) => !t.completed).length;
  const doneHabits = habits.filter((h) => h.completedToday).length;
  const topStreak = habits.reduce((max, h) => Math.max(max, h.streakDays), 0);
  const buddy = getCharacterMeta(profile.avatarBuddy);

  return (
    <View style={{ width: 244, backgroundColor: COLORS.surface, borderRightWidth: 2, borderRightColor: COLORS.border, padding: 20, justifyContent: 'space-between' }}>
      <View style={{ gap: 22 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 4 }}>
          <BrandRays size={18} />
          <Text style={{ fontFamily: FONTS.sansBold, fontSize: 26, color: COLORS.text, letterSpacing: -0.8 }}>dayloom.</Text>
        </View>
        <SketchButton label="+ Quick Add" variant="lime" onPress={() => router.push('/quick-add')} />
        <View style={{ gap: 6 }}>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 10, color: COLORS.textMuted, paddingLeft: 8 }}>MENU</Text>
          {NAV_ITEMS.map((item) => {
            const isActive = isRouteActive(pathname, item.match);
            const badge = item.label === 'Plan' ? (activeTaskCount > 0 ? String(activeTaskCount) : '') : item.label === 'Progress' && habits.length > 0 ? `${doneHabits}/${habits.length}` : '';
            return (
              <Pressable
                key={item.href}
                onPress={() => router.replace(item.href)}
                style={[
                  {
                    height: 46,
                    borderRadius: 16,
                    paddingHorizontal: 14,
                    backgroundColor: isActive ? COLORS.text : 'transparent',
                    borderWidth: isActive ? 1.8 : 0,
                    borderColor: COLORS.border,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  },
                  isActive ? sketchShadow(2, 2, 0.16) : undefined,
                ]}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <SketchIcon name={item.icon} size={18} color={isActive ? COLORS.lime : COLORS.textSec} strokeWidth={isActive ? 2.2 : 1.7} />
                  <Text style={{ fontFamily: isActive ? FONTS.sansBold : FONTS.sansMedium, fontSize: 14, color: isActive ? COLORS.white : COLORS.textSec }}>{item.label}</Text>
                </View>
                {badge !== '' && (
                  <View style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, backgroundColor: isActive ? COLORS.lime : COLORS.surfaceAlt, borderWidth: 1, borderColor: COLORS.border }}>
                    <Text style={{ fontFamily: FONTS.monoBold, fontSize: 10, color: COLORS.text }}>{badge}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={{ gap: 12 }}>
        <Pressable
          onPress={() => router.push('/onboarding')}
          style={{ padding: 12, borderRadius: 18, backgroundColor: COLORS.cobalt, borderWidth: 1.8, borderColor: COLORS.border, flexDirection: 'row', alignItems: 'center', gap: 10 }}
        >
          <HabitCharacter kind={profile.avatarBuddy} size={46} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: FONTS.hand, fontSize: 18, color: COLORS.lime }}>
              {topStreak > 0 ? `${topStreak} day streak!` : `Hi from ${buddy.name}!`}
            </Text>
            <Text style={{ fontFamily: FONTS.sans, fontSize: 10.5, color: COLORS.cobaltSoft }}>
              {topStreak > 0 ? 'Keep it rolling' : 'Replay onboarding'}
            </Text>
          </View>
        </Pressable>
        <Pressable
          onPress={() => router.push('/profile' as never)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.borderSoft }}
        >
          <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: buddy.color, borderWidth: 1.6, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12, color: COLORS.text }}>{getInitials(profile.displayName)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 13, color: COLORS.text }} numberOfLines={1}>{profile.displayName}</Text>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.textSec }}>View profile →</Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
}
