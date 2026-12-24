// Habit Details & Guided Buddy Timer (inspired directly by reference screen #3!)
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { COLORS, FONTS, sketchShadow } from '@/theme/tokens';
import { useDayloomStore } from '@/store/useDayloomStore';
import { SketchIcon } from '@/components/doodles/SketchIcons';
import { HabitCharacter, getCharacterForHabit } from '@/components/doodles/AnimatedCharacters';
import { SketchButton } from '@/components/ui/SketchUI';

const DEFAULT_TIPS = [
  'Keep a glass of water nearby before starting.',
  'Start with 2 gentle minutes if energy feels low.',
  'Celebrate finishing — streaks grow from small reps.',
];

export default function HabitDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const habit = useDayloomStore((s) => s.habits.find((h) => h.id === id));
  const toggleHabitToday = useDayloomStore((s) => s.toggleHabitToday);

  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [running]);

  if (!habit) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 14 }}>
        <Text style={{ fontFamily: FONTS.hand, fontSize: 28, color: COLORS.text }}>Habit not found</Text>
        <SketchButton label="Go Back" variant="lime" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }

  const { kind, bg } = getCharacterForHabit(habit.icon);
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  const handleFinish = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (!habit.completedToday) {
      toggleHabitToday(habit.id);
    }
    router.back();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.surface }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 18, maxWidth: 480, width: '100%', alignSelf: 'center' }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={8}
            style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}
          >
            <SketchIcon name="arrowLeft" size={19} />
          </Pressable>
          <Text style={{ fontFamily: FONTS.sansBold, fontSize: 17, color: COLORS.text }} numberOfLines={1}>
            {habit.title}
          </Text>
          <View style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: bg, borderWidth: 1.4, borderColor: COLORS.border }}>
            <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.text }}>{habit.streakDays}d</Text>
          </View>
        </View>

        {/* Animated Character Hero + Speech Bubble */}
        <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 8, gap: 6 }}>
          <View style={{ alignSelf: 'flex-end', marginRight: 20, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, backgroundColor: COLORS.lime, borderWidth: 1.7, borderColor: COLORS.border }}>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 13, color: COLORS.text }}>
              {habit.completedToday ? 'Awesome job!' : running ? 'Keep going!' : 'Good job!'}
            </Text>
          </View>
          <HabitCharacter kind={kind} size={186} paused={false} />
        </View>

        {/* Live Timer */}
        <Pressable
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            setRunning((r) => !r);
          }}
          style={{ alignItems: 'center', gap: 4 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 42, color: COLORS.text, letterSpacing: -1 }}>{String(mins).padStart(2, '0')}</Text>
            <Text style={{ fontFamily: FONTS.sans, fontSize: 16, color: COLORS.textSec }}>min</Text>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 42, color: COLORS.text, letterSpacing: -1 }}>{String(secs).padStart(2, '0')}</Text>
            <Text style={{ fontFamily: FONTS.sans, fontSize: 16, color: COLORS.textSec }}>s</Text>
          </View>
          <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12, color: COLORS.cobalt }}>
            {running ? 'Tap timer to pause' : 'Tap timer to start'}
          </Text>
        </Pressable>

        {/* Weekly Dot Strip */}
        <View style={[{ flexDirection: 'row', justifyContent: 'space-between', padding: 14, borderRadius: 18, backgroundColor: COLORS.bg, borderWidth: 1.6, borderColor: COLORS.border }, sketchShadow(2, 2, 0.1)]}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => {
            const done = habit.weekHistory[i];
            return (
              <View key={i} style={{ alignItems: 'center', gap: 5 }}>
                <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: done ? COLORS.lime : COLORS.surface, borderWidth: 1.6, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' }}>
                  {done && <SketchIcon name="check" size={14} color={COLORS.text} strokeWidth={2.5} />}
                </View>
                <Text style={{ fontFamily: FONTS.sansBold, fontSize: 10.5, color: COLORS.textSec }}>{d}</Text>
              </View>
            );
          })}
        </View>

        {/* Tips */}
        <View style={{ gap: 8 }}>
          <Text style={{ fontFamily: FONTS.sansBold, fontSize: 14.5, color: COLORS.text }}>Try some tips</Text>
          {DEFAULT_TIPS.map((tip, i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 13, borderRadius: 15, backgroundColor: COLORS.surfaceAlt }}>
              <SketchIcon name={i === 0 ? 'droplet' : i === 1 ? 'clock' : 'sun'} size={18} />
              <Text style={{ flex: 1, fontFamily: FONTS.sans, fontSize: 13, color: COLORS.text }}>{tip}</Text>
            </View>
          ))}
        </View>

        {/* Finish CTA */}
        <SketchButton label={habit.completedToday ? 'Done for today' : 'Finish'} variant="primary" icon="check" onPress={handleFinish} />
      </ScrollView>
    </SafeAreaView>
  );
}
