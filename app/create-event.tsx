// Screen 11 — Create Schedule Event (v2 UI with Date + Start & End Time Picker, Zod-validated)
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { COLORS, FONTS, sketchShadow } from '@/theme/tokens';
import {
  createEventSchema,
  formatDurationLabel,
  formatLocalISO,
  formatTime12h,
  minutesToTime,
  timeToMinutes,
} from '@/lib/validation';
import { getTodayISO, useDayloomStore } from '@/store/useDayloomStore';
import type { BlockTint } from '@/types';
import { SketchIcon } from '@/components/doodles/SketchIcons';
import { SketchButton, SketchCard } from '@/components/ui/SketchUI';

const TINTS: readonly { key: BlockTint; bg: string; label: string }[] = [
  { key: 'sage', bg: COLORS.lime, label: 'Lime' },
  { key: 'pink', bg: COLORS.pinkBright, label: 'Pink' },
  { key: 'lavender', bg: COLORS.lavenderBright, label: 'Lavender' },
  { key: 'blue', bg: COLORS.cobaltSoft, label: 'Sky' },
  { key: 'peach', bg: COLORS.peach, label: 'Peach' },
  { key: 'yellow', bg: COLORS.yellow, label: 'Butter' },
];

const QUICK_TIMES = [
  '07:00',
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '14:00',
  '16:00',
  '18:00',
  '20:00',
] as const;

function buildNextDays(count = 7) {
  const base = new Date();
  return Array.from({ length: count }, (_, idx) => {
    const d = new Date(base);
    d.setDate(base.getDate() + idx);
    return {
      iso: formatLocalISO(d),
      dayLabel: idx === 0 ? 'Today' : idx === 1 ? 'Tmrw' : d.toLocaleDateString('en-US', { weekday: 'short' }),
      num: d.getDate(),
      month: d.toLocaleDateString('en-US', { month: 'short' }),
    };
  });
}

export default function CreateEventScreen() {
  const router = useRouter();
  const addEvent = useDayloomStore((s) => s.addEvent);
  const tasks = useDayloomStore((s) => s.tasks);
  const habits = useDayloomStore((s) => s.habits);

  const days = useMemo(() => buildNextDays(7), []);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [activeField, setActiveField] = useState<'start' | 'end'>('start');
  const [tint, setTint] = useState<BlockTint>('sage');
  const [notes, setNotes] = useState('');
  const [linkedType, setLinkedType] = useState<'none' | 'task' | 'habit'>('none');
  const [linkedId, setLinkedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const durationMinutes = timeToMinutes(endTime) - timeToMinutes(startTime);

  const stepActiveTime = (deltaMinutes: number) => {
    Haptics.selectionAsync().catch(() => {});
    setError(null);
    if (activeField === 'start') {
      const nextStart = minutesToTime(Math.max(0, Math.min(23 * 60 + 45, timeToMinutes(startTime) + deltaMinutes)));
      setStartTime(nextStart);
      if (timeToMinutes(endTime) <= timeToMinutes(nextStart)) {
        const keepDuration = Math.max(30, durationMinutes > 0 ? durationMinutes : 60);
        setEndTime(minutesToTime(Math.min(23 * 60 + 59, timeToMinutes(nextStart) + keepDuration)));
      }
    } else {
      const nextEnd = minutesToTime(Math.max(0, Math.min(23 * 60 + 59, timeToMinutes(endTime) + deltaMinutes)));
      setEndTime(nextEnd);
    }
  };

  const pickPresetTime = (hhmm: string) => {
    Haptics.selectionAsync().catch(() => {});
    setError(null);
    if (activeField === 'start') {
      const keepDuration = Math.max(30, durationMinutes > 0 ? durationMinutes : 60);
      setStartTime(hhmm);
      if (timeToMinutes(endTime) <= timeToMinutes(hhmm)) {
        setEndTime(minutesToTime(Math.min(23 * 60 + 59, timeToMinutes(hhmm) + keepDuration)));
      }
    } else {
      setEndTime(hhmm);
    }
  };

  const handleSave = () => {
    const parsed = createEventSchema.safeParse({
      title,
      date,
      startTime,
      endTime,
      tint,
      notes,
      linkedTaskId: linkedType === 'task' ? linkedId : null,
      linkedHabitId: linkedType === 'habit' ? linkedId : null,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check your event details.');
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    addEvent(parsed.data);
    router.back();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 34, gap: 16, maxWidth: 520, width: '100%', alignSelf: 'center' }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={8}
            style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.surface, borderWidth: 1.8, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' }}
          >
            <SketchIcon name="arrowLeft" size={18} />
          </Pressable>
          <Text style={{ fontFamily: FONTS.hand, fontSize: 28, color: COLORS.text }}>Create Event</Text>
          <View style={{ width: 38 }} />
        </View>

        {/* Title */}
        <View style={{ gap: 6 }}>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.textSec }}>EVENT TITLE</Text>
          <TextInput
            value={title}
            onChangeText={(v) => {
              setTitle(v);
              setError(null);
            }}
            placeholder="e.g., Deep focus sprint"
            placeholderTextColor={COLORS.textMuted}
            style={{
              height: 48,
              borderRadius: 16,
              backgroundColor: COLORS.surface,
              borderWidth: 1.8,
              borderColor: COLORS.border,
              paddingHorizontal: 14,
              fontFamily: FONTS.sansMedium,
              fontSize: 14,
              color: COLORS.text,
            }}
          />
        </View>

        {/* Date Picker */}
        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.textSec }}>DATE</Text>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.cobalt }}>{date}</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {days.map((d) => {
              const selected = d.iso === date;
              return (
                <Pressable
                  key={d.iso}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setDate(d.iso);
                    setError(null);
                  }}
                  style={{
                    width: 62,
                    height: 64,
                    borderRadius: 16,
                    backgroundColor: selected ? COLORS.text : COLORS.surface,
                    borderWidth: selected ? 2 : 1.5,
                    borderColor: COLORS.border,
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 1,
                  }}
                >
                  <Text style={{ fontFamily: FONTS.sansBold, fontSize: 10.5, color: selected ? COLORS.lime : COLORS.textSec }}>{d.dayLabel}</Text>
                  <Text style={{ fontFamily: FONTS.sansBold, fontSize: 16, color: selected ? COLORS.white : COLORS.text }}>{d.num}</Text>
                  <Text style={{ fontFamily: FONTS.sans, fontSize: 9.5, color: selected ? COLORS.cobaltSoft : COLORS.textMuted }}>{d.month}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <TextInput
            value={date}
            onChangeText={(v) => {
              setDate(v);
              setError(null);
            }}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={COLORS.textMuted}
            style={{
              height: 40,
              borderRadius: 12,
              backgroundColor: COLORS.surfaceAlt,
              borderWidth: 1.4,
              borderColor: COLORS.borderSoft,
              paddingHorizontal: 12,
              fontFamily: FONTS.mono,
              fontSize: 12.5,
              color: COLORS.text,
            }}
          />
        </View>

        {/* Start & End Time Picker */}
        <SketchCard style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.textSec }}>TIME</Text>
            <View
              style={{
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 999,
                backgroundColor: durationMinutes > 0 ? COLORS.limeSoft : COLORS.pinkBrightSoft,
                borderWidth: 1.3,
                borderColor: COLORS.border,
              }}
            >
              <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: durationMinutes > 0 ? COLORS.limeInk : COLORS.pinkInk }}>
                {durationMinutes > 0 ? `Duration: ${formatDurationLabel(durationMinutes)}` : 'End must be after start'}
              </Text>
            </View>
          </View>

          {/* Start / End Selector Cards */}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Pressable
              onPress={() => setActiveField('start')}
              style={[
                {
                  flex: 1,
                  padding: 12,
                  borderRadius: 16,
                  backgroundColor: activeField === 'start' ? COLORS.cobaltSoft : COLORS.surfaceAlt,
                  borderWidth: activeField === 'start' ? 2.2 : 1.4,
                  borderColor: COLORS.border,
                  gap: 4,
                },
                activeField === 'start' ? sketchShadow(1, 2, 0.14) : undefined,
              ]}
            >
              <Text style={{ fontFamily: FONTS.monoBold, fontSize: 10, color: COLORS.textSec }}>START</Text>
              <Text style={{ fontFamily: FONTS.sansBold, fontSize: 18, color: COLORS.text }}>{formatTime12h(startTime)}</Text>
            </Pressable>

            <Pressable
              onPress={() => setActiveField('end')}
              style={[
                {
                  flex: 1,
                  padding: 12,
                  borderRadius: 16,
                  backgroundColor: activeField === 'end' ? COLORS.pinkBrightSoft : COLORS.surfaceAlt,
                  borderWidth: activeField === 'end' ? 2.2 : 1.4,
                  borderColor: COLORS.border,
                  gap: 4,
                },
                activeField === 'end' ? sketchShadow(1, 2, 0.14) : undefined,
              ]}
            >
              <Text style={{ fontFamily: FONTS.monoBold, fontSize: 10, color: COLORS.textSec }}>END</Text>
              <Text style={{ fontFamily: FONTS.sansBold, fontSize: 18, color: COLORS.text }}>{formatTime12h(endTime)}</Text>
            </Pressable>
          </View>

          {/* Fine-tune steppers for selected field */}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {([-60, -15, 15, 60] as const).map((delta) => (
              <Pressable
                key={delta}
                onPress={() => stepActiveTime(delta)}
                style={{
                  flex: 1,
                  height: 36,
                  borderRadius: 12,
                  backgroundColor: COLORS.surface,
                  borderWidth: 1.5,
                  borderColor: COLORS.border,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11.5, color: COLORS.text }}>
                  {delta > 0 ? `+${delta === 60 ? '1h' : `${delta}m`}` : `${delta === -60 ? '-1h' : `${delta}m`}`}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Quick Time Presets */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
            {QUICK_TIMES.map((t) => {
              const current = activeField === 'start' ? startTime : endTime;
              const isSelected = current === t;
              return (
                <Pressable
                  key={t}
                  onPress={() => pickPresetTime(t)}
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 6,
                    borderRadius: 999,
                    backgroundColor: isSelected ? COLORS.text : COLORS.surfaceAlt,
                    borderWidth: 1.3,
                    borderColor: COLORS.border,
                  }}
                >
                  <Text style={{ fontFamily: FONTS.monoBold, fontSize: 10.5, color: isSelected ? COLORS.lime : COLORS.text }}>
                    {formatTime12h(t)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </SketchCard>

        {/* Link Task or Habit (optional) */}
        {(tasks.length > 0 || habits.length > 0) && (
          <View style={{ gap: 8 }}>
            <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.textSec }}>LINK TASK OR HABIT</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {(['none', 'task', 'habit'] as const).map((kind) => {
                const active = linkedType === kind;
                return (
                  <Pressable
                    key={kind}
                    onPress={() => {
                      setLinkedType(kind);
                      setLinkedId(kind === 'task' ? (tasks[0]?.id ?? null) : kind === 'habit' ? (habits[0]?.id ?? null) : null);
                    }}
                    style={{
                      paddingHorizontal: 14,
                      paddingVertical: 7,
                      borderRadius: 999,
                      backgroundColor: active ? COLORS.text : COLORS.surface,
                      borderWidth: 1.5,
                      borderColor: COLORS.border,
                    }}
                  >
                    <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12, color: active ? COLORS.lime : COLORS.text, textTransform: 'capitalize' }}>
                      {kind}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {linkedType === 'task' && tasks.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {tasks.slice(0, 6).map((t) => (
                  <Pressable
                    key={t.id}
                    onPress={() => setLinkedId(t.id)}
                    style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 12, backgroundColor: linkedId === t.id ? COLORS.lavenderBright : COLORS.surface, borderWidth: 1.4, borderColor: COLORS.border }}
                  >
                    <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12, color: COLORS.text }}>{t.title}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            )}
            {linkedType === 'habit' && habits.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {habits.slice(0, 6).map((h) => (
                  <Pressable
                    key={h.id}
                    onPress={() => setLinkedId(h.id)}
                    style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 12, backgroundColor: linkedId === h.id ? COLORS.lime : COLORS.surface, borderWidth: 1.4, borderColor: COLORS.border }}
                  >
                    <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12, color: COLORS.text }}>{h.title}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            )}
          </View>
        )}

        {/* Color Tint */}
        <View style={{ gap: 8 }}>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.textSec }}>CARD COLOR</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {TINTS.map((t) => (
              <Pressable
                key={t.key}
                onPress={() => setTint(t.key)}
                accessibilityLabel={t.label}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 19,
                  backgroundColor: t.bg,
                  borderWidth: tint === t.key ? 2.8 : 1.4,
                  borderColor: COLORS.border,
                }}
              />
            ))}
          </View>
        </View>

        {/* Notes */}
        <View style={{ gap: 6 }}>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.textSec }}>NOTES (OPTIONAL)</Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Any prep or quick reminders..."
            placeholderTextColor={COLORS.textMuted}
            multiline
            style={{
              minHeight: 68,
              borderRadius: 16,
              backgroundColor: COLORS.surface,
              borderWidth: 1.6,
              borderColor: COLORS.border,
              padding: 12,
              fontFamily: FONTS.sans,
              fontSize: 13.5,
              color: COLORS.text,
              textAlignVertical: 'top',
            }}
          />
        </View>

        {error && (
          <View style={{ padding: 10, borderRadius: 12, backgroundColor: COLORS.pinkBrightSoft, borderWidth: 1.4, borderColor: COLORS.border }}>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12.5, color: COLORS.pinkInk }}>{error}</Text>
          </View>
        )}

        <SketchButton label="Save Event" variant="lime" icon="check" onPress={handleSave} />
      </ScrollView>
    </SafeAreaView>
  );
}
