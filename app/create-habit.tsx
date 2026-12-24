// Screen 08 — Create Habit Form (M08, Zod-validated)
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { COLORS, FONTS } from '@/theme/tokens';
import { createHabitSchema } from '@/lib/validation';
import { useDayloomStore } from '@/store/useDayloomStore';
import type { HabitFrequency, HabitIconName } from '@/types';
import { SketchIcon } from '@/components/doodles/SketchIcons';
import { HabitCharacter, getCharacterForHabit } from '@/components/doodles/AnimatedCharacters';
import { SketchButton } from '@/components/ui/SketchUI';

const ICON_OPTIONS: readonly HabitIconName[] = ['dumbbell', 'book', 'droplet', 'code', 'sun', 'leaf', 'music', 'heart'];
const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function CreateHabitScreen() {
  const router = useRouter();
  const addHabit = useDayloomStore((s) => s.addHabit);
  const [title, setTitle] = useState('');
  const [icon, setIcon] = useState<HabitIconName>('dumbbell');
  const [frequency, setFrequency] = useState<HabitFrequency>('daily');
  const [weekdays, setWeekdays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [error, setError] = useState<string | null>(null);

  const toggleDay = (dayIdx: number) => {
    setWeekdays((prev) => (prev.includes(dayIdx) ? prev.filter((d) => d !== dayIdx) : [...prev, dayIdx].sort()));
  };

  const handleSave = () => {
    const parsed = createHabitSchema.safeParse({
      title,
      icon,
      frequency,
      weekdays,
      reminderTime: '07:30 AM',
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check habit details.');
      return;
    }
    addHabit(parsed.data);
    router.back();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, maxWidth: 520, width: '100%', alignSelf: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={() => router.back()}>
            <Text style={{ fontFamily: FONTS.sansSemi, fontSize: 14, color: COLORS.textSec }}>Cancel</Text>
          </Pressable>
          <Text style={{ fontFamily: FONTS.hand, fontSize: 26, color: COLORS.text }}>New Habit</Text>
          <View style={{ width: 44 }} />
        </View>

        <View style={{ gap: 6 }}>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.textSec }}>HABIT NAME</Text>
          <TextInput value={title} onChangeText={(v) => { setTitle(v); setError(null); }} placeholder="e.g. Morning stretching" placeholderTextColor={COLORS.textMuted} style={{ height: 48, borderRadius: 14, backgroundColor: COLORS.surface, borderWidth: 1.8, borderColor: COLORS.border, paddingHorizontal: 14, fontFamily: FONTS.sansMedium, fontSize: 14, color: COLORS.text }} />
          {error && <Text style={{ fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.pinkInk }}>{error}</Text>}
        </View>

        <View style={{ gap: 7 }}>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.textSec }}>CHOOSE DOODLE ICON</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {ICON_OPTIONS.map((ic) => {
              const active = icon === ic;
              return (
                <Pressable key={ic} onPress={() => setIcon(ic)} style={{ width: 76, height: 58, borderRadius: 16, backgroundColor: active ? COLORS.sageSoft : COLORS.surface, borderWidth: active ? 2.2 : 1.3, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' }}>
                  <SketchIcon name={ic} size={24} />
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ gap: 7 }}>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.textSec }}>FREQUENCY</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['daily', 'weekdays', 'custom'] as const).map((f) => {
              const active = frequency === f;
              return (
                <Pressable key={f} onPress={() => { setFrequency(f); if (f === 'daily') setWeekdays([0, 1, 2, 3, 4, 5, 6]); if (f === 'weekdays') setWeekdays([0, 1, 2, 3, 4]); }} style={{ flex: 1, height: 38, borderRadius: 12, backgroundColor: active ? COLORS.border : COLORS.surface, borderWidth: 1.4, borderColor: active ? COLORS.border : COLORS.borderSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: active ? FONTS.sansBold : FONTS.sans, fontSize: 12.5, color: active ? COLORS.surface : COLORS.textSec, textTransform: 'capitalize' }}>{f}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ gap: 7 }}>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.textSec }}>REPEAT ON</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {WEEKDAYS.map((d, i) => {
              const on = weekdays.includes(i);
              return (
                <Pressable key={i} onPress={() => toggleDay(i)} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: on ? COLORS.sage : COLORS.surface, borderWidth: 1.6, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: FONTS.sansBold, fontSize: 13, color: COLORS.text }}>{d}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {(() => {
          const preview = getCharacterForHabit(icon);
          return (
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderRadius: 20, backgroundColor: preview.bg, borderWidth: 1.8, borderColor: COLORS.border }}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text style={{ fontFamily: FONTS.hand, fontSize: 22, color: COLORS.text }}>Your habit buddy!</Text>
                <Text style={{ fontFamily: FONTS.sans, fontSize: 12, color: COLORS.textSec }}>Small steps build big streaks.</Text>
              </View>
              <HabitCharacter kind={preview.kind} size={62} />
            </View>
          );
        })()}

        <SketchButton label="Save Habit" variant="lime" icon="check" onPress={handleSave} />
      </ScrollView>
    </SafeAreaView>
  );
}
