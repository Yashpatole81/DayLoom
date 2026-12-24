// Screen 05 — Insights (Live computed from real store state — zero mock data!)
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { COLORS, DESKTOP_BREAKPOINT, FONTS } from '@/theme/tokens';
import type { InsightPeriod } from '@/types';
import { useDayloomStore } from '@/store/useDayloomStore';
import { ProductivityLineChart, SketchIcon } from '@/components/doodles/SketchIcons';
import { SketchCard, SketchProgressBar, StickyNote } from '@/components/ui/SketchUI';

const PERIODS: readonly { id: InsightPeriod; label: string }[] = [
  { id: 'week', label: 'This Week' },
  { id: 'month', label: 'This Month' },
  { id: 'all', label: 'All Time' },
];

export default function InsightsScreen() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= DESKTOP_BREAKPOINT;
  const [period, setPeriod] = useState<InsightPeriod>('week');
  const [measuredChartW, setMeasuredChartW] = useState<number>(0);

  const tasks = useDayloomStore((s) => s.tasks);
  const habits = useDayloomStore((s) => s.habits);
  const reflection = useDayloomStore((s) => s.reflection);

  const tasksCompleted = tasks.filter((t) => t.completed).length;
  const habitsCompletedWeek = habits.reduce((acc, h) => acc + h.weekHistory.filter(Boolean).length, 0);
  const totalHabitSlots = habits.length * 7;
  const taskPct = tasks.length > 0 ? Math.round((tasksCompleted / tasks.length) * 100) : 0;
  const habitPct = totalHabitSlots > 0 ? Math.round((habitsCompletedWeek / totalHabitSlots) * 100) : 0;
  const productivityPct =
    tasks.length === 0 && habits.length === 0 ? 0 : Math.round((taskPct + habitPct) / (tasks.length > 0 && habits.length > 0 ? 2 : 1));
  const bestHabitStreak = habits.reduce((max, h) => Math.max(max, h.streakDays), 0);
  const taskStreak = tasksCompleted > 0 ? 1 : 0;

  const trendValues = [0, 1, 2, 3, 4, 5, 6].map((idx) =>
    habits.length > 0 ? habits.filter((h) => h.weekHistory[idx]).length / habits.length : 0
  );

  const categories = (
    [
      ['work', 'Work', COLORS.blue],
      ['study', 'Study', COLORS.lavender],
      ['personal', 'Personal', COLORS.sage],
      ['health', 'Health', COLORS.peach],
    ] as const
  ).map(([slug, label, color]) => {
    const items = tasks.filter((t) => t.category === slug);
    const done = items.filter((t) => t.completed).length;
    const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;
    return { slug, label, color, pct };
  });

  const chartW = measuredChartW > 0 ? measuredChartW : isDesktop ? Math.min(720, width - 640) : Math.max(280, width - 72);

  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: COLORS.bg }}>
      <ScrollView contentContainerStyle={{ padding: isDesktop ? 28 : 18, gap: 14, paddingBottom: 40 }} style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
            <SketchIcon name="insights" size={23} />
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: isDesktop ? 32 : 26, color: COLORS.text }}>Insights</Text>
          </View>
          <View style={{ height: 38, borderRadius: 19, backgroundColor: COLORS.surfaceAlt, borderWidth: 1.5, borderColor: COLORS.border, padding: 3, flexDirection: 'row', gap: 4 }}>
            {PERIODS.map((p) => {
              const act = period === p.id;
              return (
                <Pressable key={p.id} onPress={() => setPeriod(p.id)} style={{ paddingHorizontal: 13, height: 30, borderRadius: 15, backgroundColor: act ? COLORS.border : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: act ? FONTS.sansBold : FONTS.sansSemi, fontSize: 11.5, color: act ? COLORS.surface : COLORS.text }}>{p.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <SketchCard style={{ gap: 10 }}>
          <Text style={{ fontFamily: FONTS.sansBold, fontSize: 14.5, color: COLORS.text }}>Productivity</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 34, color: COLORS.text }}>{productivityPct}%</Text>
            <View style={{ paddingHorizontal: 9, paddingVertical: 3, borderRadius: 10, backgroundColor: COLORS.sageSoft, borderWidth: 1, borderColor: COLORS.border }}>
              <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.sageInk }}>
                {tasks.length + habits.length === 0 ? 'No data yet' : 'Live'}
              </Text>
            </View>
          </View>
          <View style={{ width: '100%' }} onLayout={(e) => setMeasuredChartW(Math.floor(e.nativeEvent.layout.width))}>
            <ProductivityLineChart width={chartW} height={116} values={trendValues} />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 8 }}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <Text key={d} style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.textSec }}>{d}</Text>
            ))}
          </View>
        </SketchCard>

        <View style={{ flexDirection: 'row', gap: 12 }}>
          <SketchCard style={{ flex: 1, gap: 6 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: FONTS.sansSemi, fontSize: 12.5, color: COLORS.textSec }}>Tasks</Text>
              <SketchIcon name="check" size={16} color={COLORS.sageInk} />
            </View>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 28, color: COLORS.text }}>{tasksCompleted}</Text>
            <Text style={{ fontFamily: FONTS.sans, fontSize: 11, color: COLORS.textSec }}>of {tasks.length} Completed</Text>
          </SketchCard>
          <SketchCard style={{ flex: 1, gap: 6 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: FONTS.sansSemi, fontSize: 12.5, color: COLORS.textSec }}>Habits</Text>
              <SketchIcon name="habits" size={17} />
            </View>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 28, color: COLORS.text }}>{habitsCompletedWeek}</Text>
            <Text style={{ fontFamily: FONTS.sans, fontSize: 11, color: COLORS.textSec }}>This Week</Text>
          </SketchCard>
        </View>

        <SketchCard style={{ gap: 10 }}>
          <Text style={{ fontFamily: FONTS.sansBold, fontSize: 14.5, color: COLORS.text }}>Tasks by Category</Text>
          {categories.map((c) => (
            <View key={c.slug} style={{ gap: 4 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.text }}>{c.label}</Text>
                <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.textSec }}>{c.pct}%</Text>
              </View>
              <SketchProgressBar percent={c.pct} color={c.color} height={11} />
            </View>
          ))}
        </SketchCard>

        {!isDesktop && <StickyNote title={productivityPct > 0 ? "You're on a roll!" : 'Fresh page!'} subtitle={productivityPct > 0 ? 'Keep going, champ!' : 'Add a task or habit to start tracking.'} bg={COLORS.peachSoft} rotate="-0.8deg" />}
      </ScrollView>

      {isDesktop && (
        <View style={{ width: 320, backgroundColor: COLORS.bgSoft, borderLeftWidth: 1.5, borderLeftColor: COLORS.borderSoft, padding: 22, gap: 16 }}>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 12, color: COLORS.textSec }}>CURRENT STREAKS</Text>
          <SketchCard style={{ gap: 13 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}><SketchIcon name="trophy" size={20} /><Text style={{ fontFamily: FONTS.sansSemi, fontSize: 13.5 }}>Task Streak</Text></View>
              <Text style={{ fontFamily: FONTS.monoBold, fontSize: 14 }}>{taskStreak} {taskStreak === 1 ? 'day' : 'days'}</Text>
            </View>
            <View style={{ height: 1, backgroundColor: COLORS.borderSoft }} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}><SketchIcon name="flame" size={20} /><Text style={{ fontFamily: FONTS.sansSemi, fontSize: 13.5 }}>Habit Streak</Text></View>
              <Text style={{ fontFamily: FONTS.monoBold, fontSize: 14 }}>{bestHabitStreak} {bestHabitStreak === 1 ? 'day' : 'days'}</Text>
            </View>
          </SketchCard>
          <SketchCard bg={COLORS.yellowSoft} style={{ gap: 6, transform: [{ rotate: '-0.8deg' }] }}>
            <Text style={{ fontFamily: FONTS.hand, fontSize: 22, color: COLORS.text }}>Weekly Reflection</Text>
            <Text style={{ fontFamily: FONTS.sketch, fontSize: 13.5, color: COLORS.text, lineHeight: 19 }}>
              {reflection || 'No reflection saved yet for today.'}
            </Text>
          </SketchCard>
          <StickyNote title={productivityPct > 0 ? "You're on a roll!" : 'Fresh page!'} subtitle={productivityPct > 0 ? 'Keep going, champ!' : 'Your progress builds here.'} bg={COLORS.peachSoft} rotate="1deg" />
        </View>
      )}
    </View>
  );
}
