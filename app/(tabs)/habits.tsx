// Screen 03 — Habit Tracker (M03 Mobile / W03 Desktop Web with weekly matrix)
import React from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, DESKTOP_BREAKPOINT, FONTS } from '@/theme/tokens';
import { useDayloomStore } from '@/store/useDayloomStore';
import { SketchIcon, SproutDoodle } from '@/components/doodles/SketchIcons';
import { SketchCard, SketchCheckbox, StickyNote } from '@/components/ui/SketchUI';

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const BAR_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function HabitsScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = width >= DESKTOP_BREAKPOINT;

  const habits = useDayloomStore((s) => s.habits);
  const selectedHabitId = useDayloomStore((s) => s.selectedHabitId);
  const toggleHabitToday = useDayloomStore((s) => s.toggleHabitToday);
  const selectHabit = useDayloomStore((s) => s.selectHabit);

  const doneToday = habits.filter((h) => h.completedToday).length;
  const topStreak = habits.reduce((max, h) => Math.max(max, h.streakDays), 0);
  const selected = habits.find((h) => h.id === selectedHabitId) ?? habits[0];
  const barHeights = DAYS.map((_, idx) => {
    if (habits.length === 0) return 6;
    const count = habits.filter((h) => h.weekHistory[idx]).length;
    return Math.max(6, Math.round((count / habits.length) * 80));
  });
  const totalSlots = habits.length * 7;
  const completedSlots = habits.reduce((acc, h) => acc + h.weekHistory.filter(Boolean).length, 0);
  const weeklyPct = totalSlots > 0 ? Math.round((completedSlots / totalSlots) * 100) : 0;

  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: COLORS.bg }}>
      <ScrollView contentContainerStyle={{ padding: isDesktop ? 28 : 18, gap: 14, paddingBottom: 40 }} style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontFamily: FONTS.sansBold, fontSize: isDesktop ? 32 : 28, color: COLORS.text }}>Habits</Text>
          <Pressable onPress={() => router.push('/create-habit')} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.surface, borderWidth: 1.7, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' }}>
            <SketchIcon name="plus" size={19} color={COLORS.border} />
          </Pressable>
        </View>

        <SketchCard bg={COLORS.peachSoft} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <SketchIcon name="flame" size={32} />
            <View>
              <Text style={{ fontFamily: FONTS.hand, fontSize: 24, color: COLORS.text }}>
                {topStreak > 0 ? `${topStreak} day streak!` : 'Start your streak!'}
              </Text>
              <Text style={{ fontFamily: FONTS.sketch, fontSize: 12.5, color: COLORS.peachInk }}>
                {topStreak > 0 ? 'Keep the momentum going' : 'Complete a habit today to begin'}
              </Text>
            </View>
          </View>
          <SproutDoodle size={34} />
        </SketchCard>

        <View style={{ gap: 9 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 15, color: COLORS.text }}>Today&apos;s Habits</Text>
            <Text style={{ fontFamily: FONTS.monoBold, fontSize: 13, color: COLORS.text }}>{doneToday} / {habits.length}</Text>
          </View>
          {habits.length === 0 ? (
            <SketchCard bg={COLORS.bgSoft} style={{ alignItems: 'center', paddingVertical: 24, gap: 6 }}>
              <SproutDoodle size={36} />
              <Text style={{ fontFamily: FONTS.hand, fontSize: 22, color: COLORS.text }}>No habits tracked yet</Text>
              <Text style={{ fontFamily: FONTS.sans, fontSize: 12, color: COLORS.textSec }}>Tap + above to add your first daily habit.</Text>
            </SketchCard>
          ) : (
            habits.map((h) => (
              <Pressable
                key={h.id}
                onPress={() => (isDesktop ? selectHabit(h.id) : toggleHabitToday(h.id))}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 11, paddingHorizontal: 12, borderRadius: 15, backgroundColor: h.completedToday ? COLORS.sageSoft : COLORS.surface, borderWidth: 1.6, borderColor: COLORS.border }}
              >
                <SketchCheckbox checked={h.completedToday} onPress={() => toggleHabitToday(h.id)} />
                <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.surface, borderWidth: 1.2, borderColor: COLORS.borderSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <SketchIcon name={h.icon} size={17} />
                </View>
                <Text style={{ flex: 1, fontFamily: FONTS.sansSemi, fontSize: 13.5, color: COLORS.text }}>{h.title}</Text>
                {isDesktop && (
                  <View style={{ flexDirection: 'row', gap: 8, marginRight: 8 }}>
                    {h.weekHistory.map((hit, i) => (
                      <View key={i} style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: hit ? COLORS.sage : COLORS.surface, borderWidth: 1.3, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' }}>
                        {hit && <SketchIcon name="check" size={11} color={COLORS.border} />}
                      </View>
                    ))}
                  </View>
                )}
                <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, backgroundColor: COLORS.peachSoft, borderWidth: 1, borderColor: COLORS.border }}>
                  <Text style={{ fontFamily: FONTS.monoBold, fontSize: 10, color: COLORS.peachInk }}>{h.streakDays}d</Text>
                </View>
              </Pressable>
            ))
          )}
        </View>

        <SketchCard style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 14.5, color: COLORS.text }}>This Week</Text>
            <Text style={{ fontFamily: FONTS.monoBold, fontSize: 14, color: COLORS.text }}>{weeklyPct}%</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 100, paddingHorizontal: 8 }}>
            {barHeights.map((bh, i) => (
              <View key={i} style={{ alignItems: 'center', gap: 6 }}>
                <View style={{ width: isDesktop ? 28 : 18, height: bh, borderTopLeftRadius: 7, borderTopRightRadius: 7, borderBottomLeftRadius: 3, borderBottomRightRadius: 3, backgroundColor: bh <= 6 ? COLORS.borderSoft : COLORS.border, borderWidth: 1.3, borderColor: COLORS.border }} />
                <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.textSec }}>{BAR_LABELS[i]}</Text>
              </View>
            ))}
          </View>
        </SketchCard>

        {!isDesktop && (
          <View style={{ padding: 12, borderRadius: 16, backgroundColor: COLORS.bgSoft, borderWidth: 1.3, borderColor: COLORS.borderSoft, gap: 7 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: FONTS.monoBold, fontSize: 10.5, color: COLORS.textSec }}>WEEKLY GRID</Text>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                {DAYS.map((d, i) => <Text key={i} style={{ width: 12, textAlign: 'center', fontFamily: FONTS.mono, fontSize: 9.5, color: COLORS.textMuted }}>{d}</Text>)}
              </View>
            </View>
            {habits.slice(0, 3).map((h) => (
              <View key={h.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontFamily: FONTS.sansSemi, fontSize: 11.5, color: COLORS.text }}>{h.shortLabel}</Text>
                <View style={{ flexDirection: 'row', gap: 12 }}>
                  {h.weekHistory.map((on, i) => (
                    <View key={i} style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: on ? COLORS.sage : COLORS.surface, borderWidth: 1.2, borderColor: COLORS.border }} />
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {isDesktop && selected && (
        <View style={{ width: 320, backgroundColor: COLORS.bgSoft, borderLeftWidth: 1.5, borderLeftColor: COLORS.borderSoft, padding: 22, gap: 16 }}>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 12, color: COLORS.textSec }}>SELECTED HABIT</Text>
          <SketchCard bg={COLORS.sageSoft} style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.surface, borderWidth: 1.6, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' }}>
                <SketchIcon name={selected.icon} size={20} />
              </View>
              <View>
                <Text style={{ fontFamily: FONTS.sansBold, fontSize: 15.5, color: COLORS.text }}>{selected.title}</Text>
                <Text style={{ fontFamily: FONTS.mono, fontSize: 10.5, color: COLORS.sageInk }}>Daily • {selected.reminderTime}</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View><Text style={{ fontFamily: FONTS.sansBold, fontSize: 22 }}>{selected.streakDays}d</Text><Text style={{ fontSize: 11, color: COLORS.textSec }}>Current</Text></View>
              <View><Text style={{ fontFamily: FONTS.sansBold, fontSize: 22 }}>{selected.bestStreakDays}d</Text><Text style={{ fontSize: 11, color: COLORS.textSec }}>Best</Text></View>
              <View><Text style={{ fontFamily: FONTS.sansBold, fontSize: 22 }}>{Math.round((selected.weekHistory.filter(Boolean).length / 7) * 100)}%</Text><Text style={{ fontSize: 11, color: COLORS.textSec }}>7-day</Text></View>
            </View>
          </SketchCard>
          <StickyNote title="Consistency beats perfection!" subtitle="Every check counts. ★" bg={COLORS.yellowSoft} rotate="-1deg" />
        </View>
      )}
    </View>
  );
}
