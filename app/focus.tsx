// Serene Focus Mode Screen — Fixed Zustand selector + Custom Time Picker + DND Notification Mute
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { COLORS, FONTS, sketchShadow } from '@/theme/tokens';
import { useDayloomStore } from '@/store/useDayloomStore';
import { SketchIcon } from '@/components/doodles/SketchIcons';
import { MochiMascot } from '@/components/doodles/AnimatedCharacters';
import { SketchButton } from '@/components/ui/SketchUI';

const DURATIONS = [15, 25, 45, 60, 90] as const;

function formatEndTime(secondsFromNow: number): string {
  const end = new Date(Date.now() + secondsFromNow * 1000);
  return end.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export default function FocusModeScreen() {
  const router = useRouter();
  const focusMode = useDayloomStore((s) => s.focusMode);
  const toggleFocusMode = useDayloomStore((s) => s.toggleFocusMode);
  const setFocusDuration = useDayloomStore((s) => s.setFocusDuration);
  const setFocusTask = useDayloomStore((s) => s.setFocusTask);
  const stopFocusMode = useDayloomStore((s) => s.stopFocusMode);
  // Select stable array reference and filter with useMemo to avoid Zustand getSnapshot infinite loop
  const tasks = useDayloomStore((s) => s.tasks);
  const pendingTasks = useMemo(() => tasks.filter((t) => !t.completed), [tasks]);

  const computeRemaining = () => {
    if (!focusMode.active || !focusMode.startedAt) return focusMode.durationMinutes * 60;
    const elapsedSec = Math.floor((Date.now() - focusMode.startedAt) / 1000);
    return Math.max(0, focusMode.durationMinutes * 60 - elapsedSec);
  };

  const [secondsLeft, setSecondsLeft] = useState(computeRemaining);

  useEffect(() => {
    setSecondsLeft(computeRemaining());
  }, [focusMode.durationMinutes, focusMode.active, focusMode.startedAt]);

  useEffect(() => {
    if (!focusMode.active || !focusMode.startedAt) return;
    const targetEnd = focusMode.startedAt + focusMode.durationMinutes * 60_000;
    const id = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((targetEnd - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        stopFocusMode();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [focusMode.active, focusMode.startedAt, focusMode.durationMinutes, stopFocusMode]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    toggleFocusMode();
  };

  const adjustMinutes = (delta: number) => {
    Haptics.selectionAsync().catch(() => {});
    const next = Math.max(5, Math.min(180, focusMode.durationMinutes + delta));
    setFocusDuration(next);
    setSecondsLeft(next * 60);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: focusMode.active ? '#192252' : COLORS.cobalt }}>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          padding: 22,
          paddingBottom: 34,
          justifyContent: 'space-between',
          maxWidth: 480,
          width: '100%',
          alignSelf: 'center',
          gap: 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={8}
            style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' }}
          >
            <SketchIcon name="x" size={18} color={COLORS.white} />
          </Pressable>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              paddingHorizontal: 14,
              paddingVertical: 6,
              borderRadius: 999,
              backgroundColor: focusMode.active ? '#A7E6BE' : 'rgba(255,255,255,0.16)',
              borderWidth: 1.4,
              borderColor: focusMode.active ? COLORS.text : 'rgba(255,255,255,0.3)',
            }}
          >
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: focusMode.active ? '#136B36' : COLORS.cobaltSoft }} />
            <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: focusMode.active ? COLORS.text : COLORS.white }}>
              {focusMode.active ? 'DND · FOCUS ON' : 'FOCUS OFF'}
            </Text>
          </View>
          <View style={{ width: 40 }} />
        </View>

        {/* Center Hero */}
        <View style={{ alignItems: 'center', gap: 10 }}>
          <Text style={{ fontFamily: FONTS.hand, fontSize: 38, color: COLORS.lime, textAlign: 'center' }}>
            {focusMode.active ? 'Deep focus time' : 'Ready to focus?'}
          </Text>
          <MochiMascot size={168} paused={!focusMode.active} />
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 56, color: COLORS.white, letterSpacing: -1.5 }}>
              {String(mins).padStart(2, '0')}
            </Text>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 36, color: COLORS.lime }}>:</Text>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 56, color: COLORS.white, letterSpacing: -1.5 }}>
              {String(secs).padStart(2, '0')}
            </Text>
          </View>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11.5, color: COLORS.lime }}>
            {focusMode.active
              ? `Ends at ${formatEndTime(secondsLeft)}`
              : `Will end around ${formatEndTime(focusMode.durationMinutes * 60)}`}
          </Text>
          <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 13, color: COLORS.cobaltSoft, textAlign: 'center' }}>
            {focusMode.taskLabel ? `Focusing on: ${focusMode.taskLabel}` : 'Silence noise and enjoy one calm block.'}
          </Text>
        </View>

        {/* DND Notification Status Banner */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            paddingHorizontal: 14,
            paddingVertical: 11,
            borderRadius: 18,
            backgroundColor: focusMode.notificationsMuted ? 'rgba(167, 230, 190, 0.2)' : 'rgba(255, 255, 255, 0.12)',
            borderWidth: 1.4,
            borderColor: focusMode.notificationsMuted ? '#A7E6BE' : 'rgba(255,255,255,0.22)',
          }}
        >
          <SketchIcon name="bell" size={19} color={focusMode.notificationsMuted ? '#A7E6BE' : COLORS.cobaltSoft} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12.5, color: COLORS.white }}>
              {focusMode.notificationsMuted ? 'Notifications muted & paused (DND)' : 'Notifications will auto-mute'}
            </Text>
            <Text style={{ fontFamily: FONTS.sans, fontSize: 11, color: COLORS.cobaltSoft }}>
              {focusMode.notificationsMuted
                ? 'All DayLoom reminders are paused until Focus Mode ends.'
                : 'Turning Focus Mode ON pauses all DayLoom reminders.'}
            </Text>
          </View>
        </View>

        {/* Controls Card */}
        <View style={[{ backgroundColor: COLORS.surface, borderRadius: 26, borderWidth: 2, borderColor: COLORS.text, padding: 18, gap: 15 }, sketchShadow(2, 4, 0.22)]}>
          {/* On / Off Switch */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={{ fontFamily: FONTS.sansBold, fontSize: 15, color: COLORS.text }}>Focus Mode (DND)</Text>
              <Text style={{ fontFamily: FONTS.sans, fontSize: 11.5, color: COLORS.textSec }}>
                {focusMode.active ? 'Reminders paused · Timer running' : 'Starts timer & mutes DayLoom alerts'}
              </Text>
            </View>
            <Switch
              value={focusMode.active}
              onValueChange={handleToggle}
              trackColor={{ false: COLORS.borderSoft, true: '#66D4C2' }}
              thumbColor={COLORS.surface}
            />
          </View>

          {/* Time Picker: Presets + Fine Steppers */}
          <View style={{ gap: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: FONTS.monoBold, fontSize: 10.5, color: COLORS.textSec }}>SELECT FOCUS TIME</Text>
              <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11.5, color: COLORS.cobalt }}>{focusMode.durationMinutes} min</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 7 }}>
              {DURATIONS.map((m) => {
                const selected = focusMode.durationMinutes === m;
                return (
                  <Pressable
                    key={m}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setFocusDuration(m);
                      setSecondsLeft(m * 60);
                    }}
                    style={{
                      flex: 1,
                      height: 38,
                      borderRadius: 12,
                      backgroundColor: selected ? COLORS.text : COLORS.surfaceAlt,
                      borderWidth: 1.5,
                      borderColor: COLORS.border,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11.5, color: selected ? COLORS.lime : COLORS.text }}>
                      {m}m
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {([-15, -5, 5, 15] as const).map((delta) => (
                <Pressable
                  key={delta}
                  onPress={() => adjustMinutes(delta)}
                  style={{
                    flex: 1,
                    height: 34,
                    borderRadius: 10,
                    backgroundColor: COLORS.surface,
                    borderWidth: 1.4,
                    borderColor: COLORS.border,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.text }}>
                    {delta > 0 ? `+${delta}m` : `${delta}m`}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Optional Task Picker */}
          {pendingTasks.length > 0 && (
            <View style={{ gap: 8 }}>
              <Text style={{ fontFamily: FONTS.monoBold, fontSize: 10.5, color: COLORS.textSec }}>FOCUS ON TASK (OPTIONAL)</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                <Pressable
                  onPress={() => setFocusTask('')}
                  style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: !focusMode.taskLabel ? COLORS.text : COLORS.surfaceAlt, borderWidth: 1.3, borderColor: COLORS.border }}
                >
                  <Text style={{ fontFamily: FONTS.sansBold, fontSize: 11.5, color: !focusMode.taskLabel ? COLORS.lime : COLORS.text }}>Free focus</Text>
                </Pressable>
                {pendingTasks.slice(0, 6).map((t) => {
                  const selected = focusMode.taskLabel === t.title;
                  return (
                    <Pressable
                      key={t.id}
                      onPress={() => setFocusTask(t.title)}
                      style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: selected ? '#ECE7FF' : COLORS.surfaceAlt, borderWidth: 1.3, borderColor: COLORS.border }}
                    >
                      <Text style={{ fontFamily: FONTS.sansBold, fontSize: 11.5, color: COLORS.text }}>{t.title}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Primary Action Button */}
          <SketchButton
            label={focusMode.active ? 'Turn Focus Mode Off' : 'Start Focus Mode'}
            variant={focusMode.active ? 'pink' : 'lime'}
            icon={focusMode.active ? 'x' : 'sun'}
            onPress={handleToggle}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
