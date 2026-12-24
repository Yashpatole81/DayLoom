// First-Time Onboarding Flow: Welcome -> Name, Age & Buddy -> Goals -> Ready -> Enter DayLoom
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { COLORS, FONTS, MOTION, sketchShadow } from '@/theme/tokens';
import { onboardingProfileSchema } from '@/lib/validation';
import { useDayloomStore, type AvatarBuddy } from '@/store/useDayloomStore';
import {
  CHARACTER_META,
  HabitCharacter,
  LoomiMascot,
  MochiMascot,
  NoriMascot,
  PipMascot,
  StarburstBadge,
  getCharacterMeta,
} from '@/components/doodles/AnimatedCharacters';

const GOAL_PRESETS: readonly { label: string; bg: string }[] = [
  { label: 'Build daily habits', bg: '#DDF8F2' },
  { label: 'Stay organized', bg: '#FFE5DA' },
  { label: 'Focus better', bg: '#ECE7FF' },
  { label: 'Study smarter', bg: '#FFF5CC' },
  { label: 'Move more', bg: '#FDE1F5' },
  { label: 'Sleep better', bg: '#E1E7FD' },
  { label: 'Read daily', bg: '#ECFBC0' },
  { label: 'Calm mind', bg: '#DDF8F2' },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const reduced = useReducedMotion();
  const existingProfile = useDayloomStore((s) => s.profile);
  const completeOnboarding = useDayloomStore((s) => s.completeOnboarding);

  const [step, setStep] = useState(0);
  const [name, setName] = useState(existingProfile.displayName);
  const [ageText, setAgeText] = useState(existingProfile.age ? String(existingProfile.age) : '');
  const [buddy, setBuddy] = useState<AvatarBuddy>(existingProfile.avatarBuddy);
  const [goals, setGoals] = useState<string[]>([...existingProfile.goals]);
  const [customGoal, setCustomGoal] = useState('');
  const [error, setError] = useState<string | null>(null);

  const btnScale = useSharedValue(1);
  const btnAnim = useAnimatedStyle(() => ({ transform: [{ scale: btnScale.value }] }));
  const selectedBuddyMeta = getCharacterMeta(buddy);

  const toggleGoal = (goal: string) => {
    Haptics.selectionAsync().catch(() => {});
    setError(null);
    setGoals((prev) => (prev.includes(goal) ? prev.filter((g) => g !== goal) : prev.length < 8 ? [...prev, goal] : prev));
  };

  const addCustomGoal = () => {
    const clean = customGoal.trim();
    if (!clean) return;
    if (!goals.includes(clean) && goals.length < 8) {
      Haptics.selectionAsync().catch(() => {});
      setGoals((prev) => [...prev, clean]);
    }
    setCustomGoal('');
    setError(null);
  };

  const handleNext = () => {
    setError(null);
    if (step === 1) {
      const trimmedName = name.trim();
      if (!trimmedName) {
        setError('Please enter your name so your buddy knows who to cheer for!');
        return;
      }
      const parsedAge = Number(ageText.trim());
      if (!ageText.trim() || !Number.isInteger(parsedAge) || parsedAge < 5 || parsedAge > 120) {
        setError('Please enter a valid age between 5 and 120.');
        return;
      }
    }
    if (step === 2 && goals.length === 0) {
      setError('Pick at least one goal to personalize your DayLoom.');
      return;
    }
    if (step < 3) {
      Haptics.selectionAsync().catch(() => {});
      setStep((s) => s + 1);
      return;
    }

    const parsed = onboardingProfileSchema.safeParse({
      displayName: name,
      age: ageText,
      goals,
      avatarBuddy: buddy,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please review your details.');
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    completeOnboarding(parsed.data);
    router.replace('/(tabs)');
  };

  const ctaLabel =
    step === 0 ? "Let's start!" : step === 3 ? 'Enter DayLoom' : 'Continue';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.cobalt }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 22,
            paddingTop: 12,
            paddingBottom: 26,
            justifyContent: 'space-between',
            maxWidth: 460,
            width: '100%',
            alignSelf: 'center',
            gap: 16,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Top Bar */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 22, color: COLORS.white, letterSpacing: -0.6 }}>dayloom.</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              {step > 0 && (
                <Pressable
                  onPress={() => {
                    setError(null);
                    setStep((s) => s - 1);
                  }}
                  hitSlop={8}
                  style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.16)' }}
                >
                  <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12, color: COLORS.white }}>Back</Text>
                </Pressable>
              )}
              <View style={{ paddingHorizontal: 11, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.16)' }}>
                <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.lime }}>{`0${step + 1} / 04`}</Text>
              </View>
            </View>
          </View>

          {/* Animated Step Body */}
          <Animated.View
            key={`step-${step}`}
            entering={reduced ? undefined : FadeIn.duration(MOTION.enterDuration)}
            style={{ flex: 1, justifyContent: 'center', gap: 16 }}
          >
            {step === 0 && (
              <>
                <View style={{ gap: 12 }}>
                  <Text style={{ fontFamily: FONTS.hand, fontSize: 48, lineHeight: 48, color: COLORS.lime }}>
                    {'BUILD BETTER\nDAYS WITH\nDAYLOOM'}
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <View style={{ paddingHorizontal: 18, paddingVertical: 11, borderRadius: 999, backgroundColor: COLORS.cobaltSoft, borderWidth: 2, borderColor: COLORS.text }}>
                      <Text style={{ fontFamily: FONTS.sketch, fontSize: 18, color: COLORS.text }}>Your playful journal</Text>
                    </View>
                    <StarburstBadge label="Hello!" size={82} bg="#FFD659" />
                  </View>
                </View>
                <View style={{ alignItems: 'center', paddingVertical: 8 }}>
                  <LoomiMascot size={214} />
                  <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 13.5, color: COLORS.cobaltSoft, textAlign: 'center', marginTop: 10, maxWidth: 300, lineHeight: 20 }}>
                    Tell us your name, age, and a few goals so we can tailor your workspace.
                  </Text>
                </View>
              </>
            )}

            {step === 1 && (
              <View style={{ gap: 14 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={{ fontFamily: FONTS.hand, fontSize: 38, lineHeight: 38, color: COLORS.lime }}>
                      Who&apos;s journaling?
                    </Text>
                    <Text style={{ fontFamily: FONTS.sans, fontSize: 13, color: COLORS.cobaltSoft, marginTop: 4 }}>
                      Introduce yourself and choose your companion.
                    </Text>
                  </View>
                  <PipMascot size={82} />
                </View>

                <View style={[{ backgroundColor: COLORS.surface, borderRadius: 24, borderWidth: 2, borderColor: COLORS.text, padding: 18, gap: 14 }, sketchShadow(2, 3, 0.2)]}>
                  <View style={{ gap: 6 }}>
                    <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.textSec }}>YOUR NAME</Text>
                    <TextInput
                      value={name}
                      onChangeText={(v) => {
                        setName(v);
                        setError(null);
                      }}
                      placeholder="e.g., Yash Patel"
                      placeholderTextColor={COLORS.textMuted}
                      autoCapitalize="words"
                      style={{ height: 48, borderRadius: 14, backgroundColor: COLORS.bg, borderWidth: 1.7, borderColor: COLORS.border, paddingHorizontal: 14, fontFamily: FONTS.sansMedium, fontSize: 15, color: COLORS.text }}
                    />
                  </View>

                  <View style={{ gap: 6 }}>
                    <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.textSec }}>YOUR AGE</Text>
                    <TextInput
                      value={ageText}
                      onChangeText={(v) => {
                        setAgeText(v.replace(/[^0-9]/g, '').slice(0, 3));
                        setError(null);
                      }}
                      placeholder="e.g., 22"
                      placeholderTextColor={COLORS.textMuted}
                      keyboardType="number-pad"
                      maxLength={3}
                      style={{ height: 48, borderRadius: 14, backgroundColor: COLORS.bg, borderWidth: 1.7, borderColor: COLORS.border, paddingHorizontal: 14, fontFamily: FONTS.monoBold, fontSize: 16, color: COLORS.text }}
                    />
                  </View>

                  <View style={{ gap: 8 }}>
                    <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.textSec }}>PICK YOUR BUDDY</Text>
                    <View style={{ flexDirection: 'row', gap: 7 }}>
                      {CHARACTER_META.map((c) => {
                        const active = buddy === c.kind;
                        return (
                          <Pressable
                            key={c.kind}
                            onPress={() => {
                              Haptics.selectionAsync().catch(() => {});
                              setBuddy(c.kind);
                            }}
                            style={{
                              flex: 1,
                              borderRadius: 16,
                              paddingVertical: 8,
                              alignItems: 'center',
                              backgroundColor: active ? c.cardBg : COLORS.bg,
                              borderWidth: active ? 2.2 : 1.3,
                              borderColor: COLORS.border,
                              gap: 2,
                            }}
                          >
                            <HabitCharacter kind={c.kind} size={46} paused={!active} />
                            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 10.5, color: COLORS.text }}>{c.name}</Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                </View>
              </View>
            )}

            {step === 2 && (
              <View style={{ gap: 14 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={{ fontFamily: FONTS.hand, fontSize: 38, lineHeight: 38, color: COLORS.lime }}>
                      What are your goals?
                    </Text>
                    <Text style={{ fontFamily: FONTS.sans, fontSize: 13, color: COLORS.cobaltSoft, marginTop: 4 }}>
                      Pick 1–8 goals (or add your own).
                    </Text>
                  </View>
                  <NoriMascot size={82} />
                </View>

                <View style={[{ backgroundColor: COLORS.surface, borderRadius: 24, borderWidth: 2, borderColor: COLORS.text, padding: 18, gap: 14 }, sketchShadow(2, 3, 0.2)]}>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
                    {GOAL_PRESETS.map((g) => {
                      const active = goals.includes(g.label);
                      return (
                        <Pressable
                          key={g.label}
                          onPress={() => toggleGoal(g.label)}
                          style={{
                            paddingHorizontal: 14,
                            paddingVertical: 10,
                            borderRadius: 999,
                            backgroundColor: active ? COLORS.text : g.bg,
                            borderWidth: active ? 2 : 1.4,
                            borderColor: COLORS.border,
                          }}
                        >
                          <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12.5, color: active ? COLORS.lime : COLORS.text }}>
                            {active ? `✓ ${g.label}` : g.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                    {goals
                      .filter((g) => !GOAL_PRESETS.some((p) => p.label === g))
                      .map((custom) => (
                        <Pressable
                          key={custom}
                          onPress={() => toggleGoal(custom)}
                          style={{
                            paddingHorizontal: 14,
                            paddingVertical: 10,
                            borderRadius: 999,
                            backgroundColor: COLORS.text,
                            borderWidth: 2,
                            borderColor: COLORS.border,
                          }}
                        >
                          <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12.5, color: COLORS.lime }}>✓ {custom}</Text>
                        </Pressable>
                      ))}
                  </View>

                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TextInput
                      value={customGoal}
                      onChangeText={setCustomGoal}
                      onSubmitEditing={addCustomGoal}
                      placeholder="Add your own goal..."
                      placeholderTextColor={COLORS.textMuted}
                      style={{ flex: 1, height: 42, borderRadius: 12, backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border, paddingHorizontal: 12, fontFamily: FONTS.sans, fontSize: 13, color: COLORS.text }}
                    />
                    <Pressable
                      onPress={addCustomGoal}
                      style={{ paddingHorizontal: 16, height: 42, borderRadius: 12, backgroundColor: COLORS.lime, borderWidth: 1.7, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Text style={{ fontFamily: FONTS.sansBold, fontSize: 13, color: COLORS.text }}>Add</Text>
                    </Pressable>
                  </View>
                  <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.textSec }}>
                    {goals.length} selected (max 8)
                  </Text>
                </View>
              </View>
            )}

            {step === 3 && (
              <View style={{ gap: 16, alignItems: 'center' }}>
                <View style={{ alignItems: 'center', gap: 4 }}>
                  <Text style={{ fontFamily: FONTS.hand, fontSize: 42, lineHeight: 44, color: COLORS.lime, textAlign: 'center' }}>
                    You&apos;re all set, {name.trim()}!
                  </Text>
                  <Text style={{ fontFamily: FONTS.sans, fontSize: 13.5, color: COLORS.cobaltSoft, textAlign: 'center' }}>
                    Your personalized DayLoom journal is ready.
                  </Text>
                </View>

                <View style={[{ width: '100%', backgroundColor: selectedBuddyMeta.cardBg, borderRadius: 26, borderWidth: 2.2, borderColor: COLORS.text, padding: 20, alignItems: 'center', gap: 12 }, sketchShadow(2, 4, 0.2)]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <HabitCharacter kind={buddy} size={108} />
                    <MochiMascot size={78} />
                  </View>
                  <View style={{ alignItems: 'center', gap: 2 }}>
                    <Text style={{ fontFamily: FONTS.sansBold, fontSize: 20, color: COLORS.text }}>{name.trim()}</Text>
                    <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11.5, color: COLORS.textSec }}>
                      Age {ageText} · Companion: {selectedBuddyMeta.name}
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
                    {goals.map((g) => (
                      <View key={g} style={{ paddingHorizontal: 11, paddingVertical: 5, borderRadius: 999, backgroundColor: COLORS.surface, borderWidth: 1.4, borderColor: COLORS.border }}>
                        <Text style={{ fontFamily: FONTS.sansBold, fontSize: 11.5, color: COLORS.text }}>{g}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            )}
          </Animated.View>

          {/* Error Banner + Progress Dots + Primary CTA */}
          <View style={{ gap: 12, alignItems: 'center' }}>
            {error && (
              <View style={{ width: '100%', padding: 11, borderRadius: 14, backgroundColor: '#FFE5DA', borderWidth: 1.6, borderColor: COLORS.border }}>
                <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12.5, color: '#7A2810', textAlign: 'center' }}>{error}</Text>
              </View>
            )}

            <View style={{ flexDirection: 'row', gap: 8 }}>
              {[0, 1, 2, 3].map((i) => (
                <View
                  key={i}
                  style={{
                    width: i === step ? 28 : 9,
                    height: 9,
                    borderRadius: 5,
                    backgroundColor: i === step ? COLORS.lime : 'rgba(255,255,255,0.35)',
                  }}
                />
              ))}
            </View>

            <Pressable
              style={{ width: '100%' }}
              onPressIn={() => { btnScale.value = withTiming(MOTION.pressScale, { duration: MOTION.pressDuration, easing: MOTION.easeOut }); }}
              onPressOut={() => { btnScale.value = withTiming(1, { duration: MOTION.pressDuration, easing: MOTION.easeOut }); }}
              onPress={handleNext}
            >
              <Animated.View
                style={[
                  {
                    width: '100%',
                    height: 54,
                    borderRadius: 18,
                    backgroundColor: COLORS.lime,
                    borderWidth: 2.2,
                    borderColor: COLORS.text,
                    alignItems: 'center',
                    justifyContent: 'center',
                  },
                  sketchShadow(2, 3, 0.25),
                  btnAnim,
                ]}
              >
                <Text style={{ fontFamily: FONTS.sansBold, fontSize: 16, color: COLORS.text }}>{ctaLabel}</Text>
              </Animated.View>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
