// PROGRESS — Unified Habits + Streaks + Productivity Insights (3rd primary tab)
import React, { useMemo } from 'react';
import { Pressable, ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { COLORS, DESKTOP_BREAKPOINT, FONTS, sketchShadow } from '@/theme/tokens';
import { useDayloomStore } from '@/store/useDayloomStore';
import { SketchIcon } from '@/components/doodles/SketchIcons';
import { HabitCharacter, MochiMascot, NoriMascot, getCharacterForHabit } from '@/components/doodles/AnimatedCharacters';
import { SketchButton, SketchCard } from '@/components/ui/SketchUI';

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const BAR_COLORS = [COLORS.lime, COLORS.lavenderBright, COLORS.pinkBright, COLORS.lime, COLORS.cobalt, COLORS.pinkBright, COLORS.lavenderBright];

export default function ProgressScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = width >= DESKTOP_BREAKPOINT;

  const habits = useDayloomStore((s) => s.habits);
  const tasks = useDayloomStore((s) => s.tasks);
  const reflection = useDayloomStore((s) => s.reflection);
  const setReflection = useDayloomStore((s) => s.setReflection);
  const toggleHabitToday = useDayloomStore((s) => s.toggleHabitToday);

  const stats = useMemo(() => {
    const tasksDone = tasks.filter((t) => t.completed).length;
    const habitChecks = habits.reduce((acc, h) => acc + h.weekHistory.filter(Boolean).length, 0);
    const habitPossible = habits.length * 7;
    const habitPct = habitPossible > 0 ? Math.round((habitChecks / habitPossible) * 100) : 0;
    const taskPct = tasks.length > 0 ? Math.round((tasksDone / tasks.length) * 100) : 0;
    const consistencyPct =
      tasks.length > 0 && habits.length > 0
        ? Math.round(taskPct * 0.45 + habitPct * 0.55)
        : habits.length > 0
        ? habitPct
        : taskPct;
    const topStreak = habits.reduce((max, h) => Math.max(max, h.streakDays), 0);
    const dailyBars = DAY_LETTERS.map((_, idx) => {
      if (habits.length === 0) return 0;
      const doneCount = habits.filter((h) => h.weekHistory[idx]).length;
      return Math.round((doneCount / habits.length) * 100);
    });
    return { tasksDone, habitChecks, consistencyPct, topStreak, dailyBars };
  }, [habits, tasks]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: COLORS.bg }}
      contentContainerStyle={{
        padding: isDesktop ? 28 : 18,
        paddingBottom: isDesktop ? 40 : 104,
        gap: 15,
        maxWidth: isDesktop ? 1040 : 520,
        width: '100%',
        alignSelf: 'center',
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontFamily: FONTS.sansBold, fontSize: 28, color: COLORS.text, letterSpacing: -0.6 }}>Progress</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: COLORS.lime, borderWidth: 1.6, borderColor: COLORS.border }}>
          <SketchIcon name="flame" size={15} />
          <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12, color: COLORS.text }}>
            {stats.topStreak > 0 ? `${stats.topStreak}d streak` : 'Start today'}
          </Text>
        </View>
      </View>

      {/* Cobalt Summary Hero Card */}
      <View
        style={[
          {
            borderRadius: 24,
            backgroundColor: COLORS.cobalt,
            borderWidth: 2,
            borderColor: COLORS.border,
            padding: 18,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          },
          sketchShadow(2, 3, 0.16),
        ]}
      >
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 10.5, color: COLORS.lime }}>THIS WEEK</Text>
          <Text style={{ fontFamily: FONTS.sansBold, fontSize: 30, color: COLORS.white, letterSpacing: -0.8 }}>
            {stats.consistencyPct}% steady
          </Text>
          <Text style={{ fontFamily: FONTS.sans, fontSize: 12.5, color: COLORS.cobaltSoft }}>
            {stats.habitChecks} habit check-ins · {stats.tasksDone} tasks done
          </Text>
        </View>
        <MochiMascot size={92} />
      </View>

      {/* Weekly Consistency Bars */}
      <SketchCard style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontFamily: FONTS.sansBold, fontSize: 14, color: COLORS.text }}>Weekly consistency</Text>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.textSec }}>Mon–Sun</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 98, paddingHorizontal: 4 }}>
          {stats.dailyBars.map((pct, i) => (
            <View key={i} style={{ alignItems: 'center', gap: 6, flex: 1 }}>
              <View style={{ width: 26, height: 74, borderRadius: 9, backgroundColor: COLORS.surfaceAlt, borderWidth: 1.2, borderColor: COLORS.borderSoft, justifyContent: 'flex-end', overflow: 'hidden' }}>
                {pct > 0 && (
                  <View
                    style={{
                      width: '100%',
                      height: `${Math.max(14, pct)}%`,
                      borderRadius: 7,
                      backgroundColor: BAR_COLORS[i],
                      borderTopWidth: 1.4,
                      borderColor: COLORS.border,
                    }}
                  />
                )}
              </View>
              <Text style={{ fontFamily: FONTS.sansBold, fontSize: 11, color: COLORS.textSec }}>{DAY_LETTERS[i]}</Text>
            </View>
          ))}
        </View>
      </SketchCard>

      {/* Active Habits */}
      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontFamily: FONTS.sansBold, fontSize: 16, color: COLORS.text }}>Active habits</Text>
          <Pressable onPress={() => router.push('/create-habit')} hitSlop={8}>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12.5, color: COLORS.cobalt }}>+ New habit</Text>
          </Pressable>
        </View>

        {habits.length === 0 ? (
          <SketchCard bg="#FFF5CC" style={{ alignItems: 'center', gap: 10, paddingVertical: 22 }}>
            <NoriMascot size={108} />
            <Text style={{ fontFamily: FONTS.hand, fontSize: 26, color: COLORS.text }}>No habits tracked yet!</Text>
            <Text style={{ fontFamily: FONTS.sans, fontSize: 12.5, color: COLORS.textSec, textAlign: 'center', maxWidth: 260 }}>
              Create a daily routine and tap it anytime for a guided buddy timer and streak view.
            </Text>
            <SketchButton label="+ Create Habit" variant="lime" onPress={() => router.push('/create-habit')} />
          </SketchCard>
        ) : (
          habits.map((h) => {
            const { kind, bg } = getCharacterForHabit(h.icon);
            return (
              <Pressable
                key={h.id}
                onPress={() => router.push(`/habit/${h.id}` as never)}
                style={[
                  {
                    borderRadius: 22,
                    backgroundColor: bg,
                    borderWidth: 2,
                    borderColor: COLORS.border,
                    padding: 14,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  },
                  sketchShadow(2, 3, 0.12),
                ]}
              >
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={{ fontFamily: FONTS.sansBold, fontSize: 15.5, color: COLORS.text }}>{h.title}</Text>
                  <View style={{ flexDirection: 'row', gap: 4 }}>
                    {h.weekHistory.map((done, idx) => (
                      <View
                        key={idx}
                        style={{
                          width: 14,
                          height: 14,
                          borderRadius: 7,
                          backgroundColor: done ? COLORS.text : 'rgba(255,255,255,0.65)',
                          borderWidth: 1.2,
                          borderColor: COLORS.border,
                        }}
                      />
                    ))}
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.text }}>
                      {h.streakDays}d streak · Best {h.bestStreakDays}d
                    </Text>
                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation();
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                        toggleHabitToday(h.id);
                      }}
                      hitSlop={6}
                      style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99, backgroundColor: h.completedToday ? COLORS.text : COLORS.surface, borderWidth: 1.2, borderColor: COLORS.border }}
                    >
                      <Text style={{ fontFamily: FONTS.sansBold, fontSize: 10, color: h.completedToday ? COLORS.lime : COLORS.text }}>
                        {h.completedToday ? 'Done' : 'Check in'}
                      </Text>
                    </Pressable>
                  </View>
                </View>
                <HabitCharacter kind={kind} size={64} />
              </Pressable>
            );
          })
        )}
      </View>

      {/* Daily Reflection Note */}
      <SketchCard bg={COLORS.yellowSoft} style={{ gap: 8 }}>
        <Text style={{ fontFamily: FONTS.hand, fontSize: 22, color: COLORS.text }}>Quick reflection</Text>
        <TextInput
          value={reflection}
          onChangeText={setReflection}
          placeholder="What felt easy today?"
          placeholderTextColor={COLORS.textMuted}
          multiline
          style={{
            minHeight: 54,
            fontFamily: FONTS.sans,
            fontSize: 13.5,
            color: COLORS.text,
            textAlignVertical: 'top',
          }}
        />
      </SketchCard>
    </ScrollView>
  );
}
