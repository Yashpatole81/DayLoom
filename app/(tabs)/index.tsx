// TODAY — Unified Daily Dashboard (Clean empty states + animated characters + 3-tab floating nav clearance)
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { COLORS, DESKTOP_BREAKPOINT, FONTS, MOTION, sketchShadow } from '@/theme/tokens';
import { getInitials, getTodayISO, useDayloomStore } from '@/store/useDayloomStore';
import { formatLocalISO } from '@/lib/validation';
import { SketchIcon } from '@/components/doodles/SketchIcons';
import { HabitCharacter, LoomiMascot, MochiMascot, NoriMascot, PipMascot, getCharacterForHabit, getCharacterMeta } from '@/components/doodles/AnimatedCharacters';
import { SketchButton, SketchCard, SketchCheckbox, SketchProgressBar, TagPill } from '@/components/ui/SketchUI';

function buildWeekStrip(anchor: Date, weekStartsOn: 'mon' | 'sun') {
  const day = anchor.getDay();
  const offset = weekStartsOn === 'sun' ? -day : day === 0 ? -6 : 1 - day;
  const labels = weekStartsOn === 'sun'
    ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return labels.map((label, idx) => {
    const d = new Date(anchor);
    d.setDate(anchor.getDate() + offset + idx);
    return {
      iso: formatLocalISO(d),
      num: d.getDate(),
      label,
    };
  });
}

function greetingForHour(hour: number): string {
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export default function TodayScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = width >= DESKTOP_BREAKPOINT;

  const profile = useDayloomStore((s) => s.profile);
  const focusMode = useDayloomStore((s) => s.focusMode);
  const toggleFocusMode = useDayloomStore((s) => s.toggleFocusMode);
  const tasks = useDayloomStore((s) => s.tasks);
  const habits = useDayloomStore((s) => s.habits);
  const blocks = useDayloomStore((s) => s.blocks);
  const toggleTask = useDayloomStore((s) => s.toggleTask);
  const toggleHabitToday = useDayloomStore((s) => s.toggleHabitToday);
  const buddy = getCharacterMeta(profile.avatarBuddy);
  const firstName = profile.displayName.trim().split(/\s+/)[0] || 'Friend';

  const today = useMemo(() => new Date(), []);
  const todayISO = getTodayISO();
  const weekDays = useMemo(() => buildWeekStrip(today, profile.weekStartsOn), [today, profile.weekStartsOn]);
  const [selectedISO, setSelectedISO] = useState(todayISO);

  const tasksDone = tasks.filter((t) => t.completed).length;
  const habitsDone = habits.filter((h) => h.completedToday).length;
  const totalItems = tasks.length + habits.length;
  const progressPct = totalItems > 0 ? Math.round(((tasksDone + habitsDone) / totalItems) * 100) : 0;
  const dayBlocks = blocks.filter((b) => b.date === selectedISO);
  const isEmpty = tasks.length === 0 && habits.length === 0 && blocks.length === 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: COLORS.bg }}
      contentContainerStyle={{
        padding: isDesktop ? 28 : 18,
        paddingBottom: isDesktop ? 40 : 104,
        gap: 16,
        maxWidth: isDesktop ? 1040 : 520,
        width: '100%',
        alignSelf: 'center',
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flex: 1, paddingRight: 10 }}>
          <Text style={{ fontFamily: FONTS.sansBold, fontSize: isDesktop ? 30 : 25, color: COLORS.text, letterSpacing: -0.6 }}>
            {greetingForHour(today.getHours())}, {firstName}
          </Text>
          <Text style={{ fontFamily: FONTS.sans, fontSize: 13, color: COLORS.textSec }}>
            {today.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })} · Plan your day. Build your habits.
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/profile' as never)}
          accessibilityLabel="Open profile"
          style={[
            {
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: buddy.color,
              borderWidth: 2,
              borderColor: COLORS.border,
              alignItems: 'center',
              justifyContent: 'center',
            },
            sketchShadow(1, 2, 0.16),
          ]}
        >
          <Text style={{ fontFamily: FONTS.sansBold, fontSize: 13, color: COLORS.text }}>{getInitials(profile.displayName)}</Text>
        </Pressable>
      </View>

      {/* Focus Mode Toggle Bar */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 14,
          paddingVertical: 10,
          borderRadius: 18,
          backgroundColor: focusMode.active ? '#192252' : '#ECE7FF',
          borderWidth: 1.8,
          borderColor: COLORS.border,
          gap: 10,
        }}
      >
        <Pressable
          onPress={() => router.push('/focus' as never)}
          style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }}
        >
          <View
            style={{
              width: 10,
              height: 10,
              borderRadius: 5,
              backgroundColor: focusMode.active ? '#A7E6BE' : COLORS.textMuted,
            }}
          />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 13.5, color: focusMode.active ? COLORS.white : COLORS.text }}>
              {focusMode.active ? 'Focus Mode ON · Alerts muted' : 'Focus Mode is OFF'}
            </Text>
            <Text style={{ fontFamily: FONTS.sans, fontSize: 11, color: focusMode.active ? COLORS.cobaltSoft : COLORS.textSec }}>
              {focusMode.active
                ? `${focusMode.durationMinutes}m DND session · Tap to open timer`
                : 'Tap to pick time or toggle ON (DND)'}
            </Text>
          </View>
        </Pressable>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            toggleFocusMode();
          }}
          hitSlop={6}
          style={{
            paddingHorizontal: 14,
            paddingVertical: 7,
            borderRadius: 999,
            backgroundColor: focusMode.active ? COLORS.pinkBright : COLORS.lime,
            borderWidth: 1.6,
            borderColor: COLORS.border,
          }}
        >
          <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12, color: COLORS.text }}>
            {focusMode.active ? 'Turn Off' : 'Start'}
          </Text>
        </Pressable>
      </View>

      {/* Week Strip */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 6 }}>
        {weekDays.map((d) => {
          const isSelected = d.iso === selectedISO;
          const isToday = d.iso === todayISO;
          return (
            <Pressable
              key={d.iso}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setSelectedISO(d.iso);
              }}
              style={{
                flex: 1,
                height: 60,
                borderRadius: 16,
                backgroundColor: isSelected ? COLORS.text : isToday ? COLORS.limeSoft : COLORS.surface,
                borderWidth: isSelected ? 2 : 1.4,
                borderColor: COLORS.border,
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
              }}
            >
              <Text style={{ fontFamily: FONTS.sansBold, fontSize: 14, color: isSelected ? COLORS.white : COLORS.text }}>{d.num}</Text>
              <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 10.5, color: isSelected ? COLORS.lime : COLORS.textSec }}>{d.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Daily Progress Card */}
      <SketchCard style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontFamily: FONTS.sansBold, fontSize: 14.5, color: COLORS.text }}>Today&apos;s progress</Text>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 14, color: COLORS.cobalt }}>{progressPct}%</Text>
        </View>
        <SketchProgressBar percent={progressPct} color={COLORS.lime} height={13} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 11.5, color: COLORS.textSec }}>
            {tasksDone}/{tasks.length} tasks
          </Text>
          <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 11.5, color: COLORS.textSec }}>
            {habitsDone}/{habits.length} habits
          </Text>
          <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 11.5, color: COLORS.textSec }}>
            {dayBlocks.length} events
          </Text>
        </View>
      </SketchCard>

      {/* Friendly Animated Empty State (no mock data!) */}
      {isEmpty ? (
        <View
          style={[
            {
              borderRadius: 26,
              backgroundColor: COLORS.cobalt,
              borderWidth: 2,
              borderColor: COLORS.border,
              padding: 20,
              alignItems: 'center',
              gap: 14,
            },
            sketchShadow(2, 4, 0.16),
          ]}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <PipMascot size={82} />
            <LoomiMascot size={108} />
            <NoriMascot size={82} />
          </View>
          <View style={{ alignItems: 'center', gap: 4 }}>
            <Text style={{ fontFamily: FONTS.hand, fontSize: 30, color: COLORS.lime, textAlign: 'center' }}>
              Fresh page, ready to go!
            </Text>
            <Text style={{ fontFamily: FONTS.sans, fontSize: 13, color: COLORS.cobaltSoft, textAlign: 'center', lineHeight: 19, maxWidth: 280 }}>
              Tap the lime + button to add your first task, habit, or daily time block.
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 10, width: '100%' }}>
            <SketchButton label="+ Add First Item" variant="lime" onPress={() => router.push('/quick-add')} className="flex-1" />
            <SketchButton label="Tour" variant="secondary" onPress={() => router.push('/onboarding')} />
          </View>
        </View>
      ) : (
        <>
          {/* Today's Habit Character Cards */}
          <View style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: FONTS.sansBold, fontSize: 16, color: COLORS.text }}>Today&apos;s habits</Text>
              <Pressable onPress={() => router.replace('/(tabs)/progress')} hitSlop={8}>
                <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12.5, color: COLORS.cobalt }}>Progress →</Text>
              </Pressable>
            </View>
            {habits.length === 0 ? (
              <SketchCard bg="#ECE7FF" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <MochiMascot size={66} />
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={{ fontFamily: FONTS.sansBold, fontSize: 14, color: COLORS.text }}>No habits yet</Text>
                  <Text style={{ fontFamily: FONTS.sans, fontSize: 12, color: COLORS.textSec }}>Add a habit to meet your DayLoom buddy!</Text>
                </View>
              </SketchCard>
            ) : (
              habits.slice(0, 4).map((h) => {
                const { kind, bg } = getCharacterForHabit(h.icon);
                return (
                  <HabitBannerCard
                    key={h.id}
                    title={h.title}
                    meta={h.completedToday ? 'Done!' : `${h.streakDays}d streak`}
                    bg={bg}
                    done={h.completedToday}
                    onPress={() => router.push(`/habit/${h.id}` as never)}
                    onToggle={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                      toggleHabitToday(h.id);
                    }}
                  >
                    <HabitCharacter kind={kind} size={74} />
                  </HabitBannerCard>
                );
              })
            )}
          </View>

          {/* Today's Tasks */}
          <View style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: FONTS.sansBold, fontSize: 16, color: COLORS.text }}>Today&apos;s tasks</Text>
              <Pressable onPress={() => router.replace('/(tabs)/plan')} hitSlop={8}>
                <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12.5, color: COLORS.cobalt }}>Open Plan →</Text>
              </Pressable>
            </View>
            {tasks.length === 0 ? (
              <SketchCard bg={COLORS.lavenderSoft}>
                <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 13, color: COLORS.textSec }}>No tasks added yet — tap + to jot one down.</Text>
              </SketchCard>
            ) : (
              tasks.slice(0, 4).map((t) => (
                <Pressable
                  key={t.id}
                  onPress={() => router.push(`/task/${t.id}`)}
                  style={[
                    {
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      backgroundColor: COLORS.surface,
                      borderRadius: 18,
                      borderWidth: 1.8,
                      borderColor: COLORS.border,
                      paddingHorizontal: 14,
                      paddingVertical: 12,
                      gap: 10,
                    },
                    sketchShadow(2, 2, 0.12),
                  ]}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                    <SketchCheckbox
                      checked={t.completed}
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                        toggleTask(t.id);
                      }}
                    />
                    <View style={{ flex: 1 }}>
                      <Text
                        numberOfLines={1}
                        style={{
                          fontFamily: FONTS.sansBold,
                          fontSize: 14,
                          color: t.completed ? COLORS.textMuted : COLORS.text,
                          textDecorationLine: t.completed ? 'line-through' : 'none',
                        }}
                      >
                        {t.title}
                      </Text>
                      <Text style={{ fontFamily: FONTS.sans, fontSize: 11.5, color: COLORS.textSec }}>{t.dueLabel}</Text>
                    </View>
                  </View>
                  <TagPill variant={t.category} />
                </Pressable>
              ))
            )}
          </View>

          {/* Daily Schedule Preview */}
          <View style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: FONTS.sansBold, fontSize: 16, color: COLORS.text }}>Upcoming schedule</Text>
              <Pressable onPress={() => router.push('/create-event')} hitSlop={8}>
                <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12.5, color: COLORS.cobalt }}>+ Event</Text>
              </Pressable>
            </View>
            {dayBlocks.length === 0 ? (
              <SketchCard bg={COLORS.peachSoft} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 13, color: COLORS.text }}>No events planned for this day yet.</Text>
                <SketchIcon name="planner" size={18} color={COLORS.peachInk} />
              </SketchCard>
            ) : (
              dayBlocks.slice(0, 3).map((b) => (
                <Pressable
                  key={b.id}
                  onPress={() => router.replace('/(tabs)/plan')}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingHorizontal: 14,
                    paddingVertical: 12,
                    borderRadius: 16,
                    backgroundColor: COLORS.peachSoft,
                    borderWidth: 1.7,
                    borderColor: COLORS.border,
                  }}
                >
                  <View>
                    <Text style={{ fontFamily: FONTS.sansBold, fontSize: 13.5, color: COLORS.text }}>{b.title}</Text>
                    <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.textSec }}>
                      {b.timeLabel} · {b.durationLabel}
                    </Text>
                  </View>
                  <SketchIcon name="chevronRight" size={16} />
                </Pressable>
              ))
            )}
          </View>
        </>
      )}
    </ScrollView>
  );
}

function HabitBannerCard({
  title,
  meta,
  bg,
  done,
  onPress,
  onToggle,
  children,
}: {
  title: string;
  meta: string;
  bg: string;
  done: boolean;
  onPress: () => void;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      onPressIn={() => { scale.value = withTiming(0.98, { duration: MOTION.pressDuration, easing: MOTION.easeOut }); }}
      onPressOut={() => { scale.value = withTiming(1, { duration: MOTION.pressDuration, easing: MOTION.easeOut }); }}
      onPress={onPress}
    >
      <Animated.View
        style={[
          {
            borderRadius: 24,
            backgroundColor: bg,
            borderWidth: 2,
            borderColor: COLORS.border,
            padding: 14,
            minHeight: 112,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            overflow: 'hidden',
          },
          sketchShadow(2, 3, 0.14),
          animStyle,
        ]}
      >
        <View style={{ flex: 1, gap: 8, paddingRight: 8 }}>
          <Text style={{ fontFamily: FONTS.sansBold, fontSize: 16.5, color: COLORS.text }}>{title}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.72)', borderWidth: 1.3, borderColor: COLORS.border }}>
              <Text style={{ fontFamily: FONTS.sansBold, fontSize: 11, color: COLORS.text }}>{meta}</Text>
            </View>
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                onToggle();
              }}
              hitSlop={8}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 999,
                backgroundColor: done ? COLORS.text : COLORS.surface,
                borderWidth: 1.4,
                borderColor: COLORS.border,
              }}
            >
              <Text style={{ fontFamily: FONTS.sansBold, fontSize: 11, color: done ? COLORS.lime : COLORS.text }}>
                {done ? 'Completed' : 'Mark done'}
              </Text>
            </Pressable>
          </View>
        </View>
        <View style={{ alignItems: 'center', justifyContent: 'center' }}>{children}</View>
      </Animated.View>
    </Pressable>
  );
}
