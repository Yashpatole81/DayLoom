// User Profile Screen — Editable name, bio, animated original mascot avatar, live stats & preferences
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { COLORS, FONTS, sketchShadow } from '@/theme/tokens';
import { getInitials, useDayloomStore } from '@/store/useDayloomStore';
import { SketchIcon } from '@/components/doodles/SketchIcons';
import { CHARACTER_META, HabitCharacter, getCharacterMeta } from '@/components/doodles/AnimatedCharacters';
import { SketchButton, SketchCard } from '@/components/ui/SketchUI';

export default function ProfileScreen() {
  const router = useRouter();
  const profile = useDayloomStore((s) => s.profile);
  const focusMode = useDayloomStore((s) => s.focusMode);
  const toggleFocusMode = useDayloomStore((s) => s.toggleFocusMode);
  const updateProfile = useDayloomStore((s) => s.updateProfile);
  const resetAllData = useDayloomStore((s) => s.resetAllData);
  const tasks = useDayloomStore((s) => s.tasks);
  const habits = useDayloomStore((s) => s.habits);
  const blocks = useDayloomStore((s) => s.blocks);

  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [newGoal, setNewGoal] = useState('');

  const buddy = getCharacterMeta(profile.avatarBuddy);

  const stats = useMemo(() => {
    const tasksDone = tasks.filter((t) => t.completed).length;
    const bestStreak = habits.reduce((max, h) => Math.max(max, h.bestStreakDays), 0);
    return [
      { label: 'Tasks done', value: String(tasksDone), bg: '#FFE5DA' },
      { label: 'Active habits', value: String(habits.length), bg: '#DDF8F2' },
      { label: 'Best streak', value: `${bestStreak}d`, bg: '#FFF5CC' },
      { label: 'Events', value: String(blocks.length), bg: '#ECE7FF' },
    ];
  }, [tasks, habits, blocks]);

  const flashSaved = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 16, maxWidth: 520, width: '100%', alignSelf: 'center' }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={8}
            style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.surface, borderWidth: 1.8, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' }}
          >
            <SketchIcon name="arrowLeft" size={18} />
          </Pressable>
          <Text style={{ fontFamily: FONTS.hand, fontSize: 30, color: COLORS.text }}>Profile</Text>
          {savedNotice ? (
            <View style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: '#DDF8F2', borderWidth: 1.4, borderColor: COLORS.border }}>
              <Text style={{ fontFamily: FONTS.sansBold, fontSize: 11, color: COLORS.text }}>Saved!</Text>
            </View>
          ) : (
            <View style={{ width: 40 }} />
          )}
        </View>

        {/* Hero Mascot Card */}
        <View
          style={[
            {
              borderRadius: 28,
              backgroundColor: buddy.cardBg,
              borderWidth: 2,
              borderColor: COLORS.border,
              padding: 20,
              alignItems: 'center',
              gap: 10,
            },
            sketchShadow(2, 4, 0.14),
          ]}
        >
          <HabitCharacter kind={profile.avatarBuddy} size={136} />
          <View style={{ alignItems: 'center', gap: 2 }}>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 22, color: COLORS.text }}>
              {profile.displayName.trim() || 'DayLoom Friend'}
            </Text>
            <View style={{ paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, backgroundColor: buddy.color, borderWidth: 1.4, borderColor: COLORS.border }}>
              <Text style={{ fontFamily: FONTS.monoBold, fontSize: 10.5, color: COLORS.text }}>
                {buddy.name}{profile.age ? ` · Age ${profile.age}` : ''} · {getInitials(profile.displayName)}
              </Text>
            </View>
          </View>
        </View>

        {/* Original Mascot Avatar Picker */}
        <View style={{ gap: 8 }}>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.textSec }}>CHOOSE YOUR DAYLOOM BUDDY</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {CHARACTER_META.map((c) => {
              const selected = profile.avatarBuddy === c.kind;
              return (
                <Pressable
                  key={c.kind}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    updateProfile({ avatarBuddy: c.kind });
                  }}
                  style={[
                    {
                      flex: 1,
                      borderRadius: 18,
                      paddingVertical: 10,
                      paddingHorizontal: 4,
                      backgroundColor: selected ? c.cardBg : COLORS.surface,
                      borderWidth: selected ? 2.4 : 1.4,
                      borderColor: COLORS.border,
                      alignItems: 'center',
                      gap: 4,
                    },
                    selected ? sketchShadow(1, 2, 0.14) : undefined,
                  ]}
                >
                  <HabitCharacter kind={c.kind} size={52} paused={!selected} />
                  <Text style={{ fontFamily: FONTS.sansBold, fontSize: 11.5, color: COLORS.text }}>{c.name}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Live Stats Snapshot */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {stats.map((st) => (
            <View
              key={st.label}
              style={{
                width: '48%',
                flexGrow: 1,
                borderRadius: 18,
                backgroundColor: st.bg,
                borderWidth: 1.7,
                borderColor: COLORS.border,
                padding: 14,
                gap: 2,
              }}
            >
              <Text style={{ fontFamily: FONTS.sansBold, fontSize: 24, color: COLORS.text }}>{st.value}</Text>
              <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 11.5, color: COLORS.textSec }}>{st.label}</Text>
            </View>
          ))}
        </View>

        {/* Editable Details */}
        <SketchCard style={{ gap: 12 }}>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.textSec }}>ABOUT YOU</Text>
          <View style={{ gap: 5 }}>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12, color: COLORS.text }}>Display name</Text>
            <TextInput
              value={profile.displayName}
              onChangeText={(v) => updateProfile({ displayName: v })}
              placeholder="Your name"
              placeholderTextColor={COLORS.textMuted}
              style={{
                height: 44,
                borderRadius: 14,
                backgroundColor: COLORS.bg,
                borderWidth: 1.5,
                borderColor: COLORS.border,
                paddingHorizontal: 12,
                fontFamily: FONTS.sansMedium,
                fontSize: 14,
                color: COLORS.text,
              }}
            />
          </View>
          <View style={{ gap: 5 }}>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12, color: COLORS.text }}>Age</Text>
            <TextInput
              value={profile.age ? String(profile.age) : ''}
              onChangeText={(v) => {
                const digits = v.replace(/[^0-9]/g, '').slice(0, 3);
                updateProfile({ age: digits ? Number(digits) : null });
              }}
              placeholder="e.g., 22"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="number-pad"
              maxLength={3}
              style={{
                height: 44,
                borderRadius: 14,
                backgroundColor: COLORS.bg,
                borderWidth: 1.5,
                borderColor: COLORS.border,
                paddingHorizontal: 12,
                fontFamily: FONTS.monoBold,
                fontSize: 14,
                color: COLORS.text,
              }}
            />
          </View>
          <View style={{ gap: 6 }}>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12, color: COLORS.text }}>Your goals ({profile.goals.length})</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
              {profile.goals.map((g) => (
                <Pressable
                  key={g}
                  onPress={() => updateProfile({ goals: profile.goals.filter((item) => item !== g) })}
                  style={{ paddingHorizontal: 11, paddingVertical: 5, borderRadius: 999, backgroundColor: '#FFF5CC', borderWidth: 1.3, borderColor: COLORS.border }}
                >
                  <Text style={{ fontFamily: FONTS.sansBold, fontSize: 11.5, color: COLORS.text }}>{g} ×</Text>
                </Pressable>
              ))}
              {profile.goals.length === 0 && (
                <Text style={{ fontFamily: FONTS.sans, fontSize: 12, color: COLORS.textMuted }}>No goals added yet.</Text>
              )}
            </View>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
              <TextInput
                value={newGoal}
                onChangeText={setNewGoal}
                placeholder="Add another goal..."
                placeholderTextColor={COLORS.textMuted}
                style={{ flex: 1, height: 38, borderRadius: 12, backgroundColor: COLORS.bg, borderWidth: 1.4, borderColor: COLORS.border, paddingHorizontal: 10, fontFamily: FONTS.sans, fontSize: 12.5, color: COLORS.text }}
              />
              <Pressable
                onPress={() => {
                  const clean = newGoal.trim();
                  if (!clean || profile.goals.includes(clean)) return;
                  updateProfile({ goals: [...profile.goals, clean] });
                  setNewGoal('');
                }}
                style={{ paddingHorizontal: 14, height: 38, borderRadius: 12, backgroundColor: '#DDF8F2', borderWidth: 1.4, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' }}
              >
                <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12, color: COLORS.text }}>+ Add</Text>
              </Pressable>
            </View>
          </View>
          <View style={{ gap: 5 }}>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12, color: COLORS.text }}>Personal tagline</Text>
            <TextInput
              value={profile.bio}
              onChangeText={(v) => updateProfile({ bio: v })}
              placeholder="Short note about your goals..."
              placeholderTextColor={COLORS.textMuted}
              multiline
              style={{
                minHeight: 56,
                borderRadius: 14,
                backgroundColor: COLORS.bg,
                borderWidth: 1.5,
                borderColor: COLORS.border,
                padding: 12,
                fontFamily: FONTS.sans,
                fontSize: 13,
                color: COLORS.text,
                textAlignVertical: 'top',
              }}
            />
          </View>
          <SketchButton label="Save Profile" variant="lime" icon="check" onPress={flashSaved} />
        </SketchCard>

        {/* Preferences */}
        <SketchCard style={{ gap: 14 }}>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.textSec }}>PREFERENCES</Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View>
              <Text style={{ fontFamily: FONTS.sansBold, fontSize: 14, color: COLORS.text }}>Week starts on</Text>
              <Text style={{ fontFamily: FONTS.sans, fontSize: 11.5, color: COLORS.textSec }}>Used on Today &amp; Plan strips</Text>
            </View>
            <View style={{ flexDirection: 'row', backgroundColor: COLORS.surfaceAlt, borderRadius: 999, borderWidth: 1.4, borderColor: COLORS.border, padding: 2 }}>
              {(['mon', 'sun'] as const).map((day) => {
                const active = profile.weekStartsOn === day;
                return (
                  <Pressable
                    key={day}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      updateProfile({ weekStartsOn: day });
                    }}
                    style={{ paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, backgroundColor: active ? COLORS.text : 'transparent' }}
                  >
                    <Text style={{ fontFamily: FONTS.sansBold, fontSize: 11, color: active ? COLORS.lime : COLORS.textSec, textTransform: 'uppercase' }}>
                      {day}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.borderSoft }}>
            <Pressable onPress={() => router.push('/focus' as never)} style={{ flex: 1 }}>
              <Text style={{ fontFamily: FONTS.sansBold, fontSize: 14, color: COLORS.text }}>Focus Mode (DND)</Text>
              <Text style={{ fontFamily: FONTS.sans, fontSize: 11.5, color: COLORS.cobalt }}>
                {focusMode.active ? `Active (${focusMode.durationMinutes}m) · Alerts muted` : 'Tap to pick time & mute alerts'}
              </Text>
            </Pressable>
            <Switch
              value={focusMode.active}
              onValueChange={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                toggleFocusMode();
              }}
              trackColor={{ false: COLORS.borderSoft, true: '#B6A4FF' }}
              thumbColor={COLORS.surface}
            />
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.borderSoft }}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={{ fontFamily: FONTS.sansBold, fontSize: 14, color: COLORS.text }}>Daily reminders</Text>
              <Text style={{ fontFamily: FONTS.sans, fontSize: 11.5, color: focusMode.notificationsMuted ? COLORS.pinkInk : COLORS.textSec }}>
                {focusMode.notificationsMuted ? 'Paused while Focus Mode is ON' : 'Gentle nudge for habits'}
              </Text>
            </View>
            <Switch
              value={profile.remindersEnabled && !focusMode.notificationsMuted}
              disabled={focusMode.notificationsMuted}
              onValueChange={(v) => updateProfile({ remindersEnabled: v })}
              trackColor={{ false: COLORS.borderSoft, true: '#66D4C2' }}
              thumbColor={COLORS.surface}
            />
          </View>
        </SketchCard>

        {/* Data Actions */}
        <SketchCard style={{ gap: 10 }}>
          {!confirmReset ? (
            <Pressable onPress={() => setConfirmReset(true)} style={{ paddingVertical: 6 }}>
              <Text style={{ fontFamily: FONTS.sansBold, fontSize: 13.5, color: COLORS.pinkInk }}>Clear local tasks, habits &amp; events</Text>
            </Pressable>
          ) : (
            <View style={{ flexDirection: 'row', gap: 10, paddingTop: 4 }}>
              <SketchButton label="Cancel" variant="secondary" onPress={() => setConfirmReset(false)} className="flex-1" />
              <SketchButton
                label="Confirm Reset"
                variant="pink"
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
                  resetAllData();
                  setConfirmReset(false);
                }}
                className="flex-1"
              />
            </View>
          )}
          <Text style={{ fontFamily: FONTS.sans, fontSize: 11.5, color: COLORS.textMuted }}>
            Data backup will be added in a future update.
          </Text>
        </SketchCard>
      </ScrollView>
    </SafeAreaView>
  );
}
