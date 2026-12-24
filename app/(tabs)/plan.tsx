// PLAN — Unified Tasks + Calendar / Weekly Planner (2nd primary tab)
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { COLORS, DESKTOP_BREAKPOINT, FONTS, sketchShadow } from '@/theme/tokens';
import { getTodayISO, useDayloomStore } from '@/store/useDayloomStore';
import { formatLocalISO } from '@/lib/validation';
import type { Category } from '@/types';
import { SketchIcon } from '@/components/doodles/SketchIcons';
import { PipMascot } from '@/components/doodles/AnimatedCharacters';
import { SketchButton, SketchCard, SketchCheckbox, SketchSearchBar, TagPill } from '@/components/ui/SketchUI';

type PlanMode = 'tasks' | 'calendar';
type StatusFilter = 'all' | 'pending' | 'completed';

const BLOCK_COLORS: Record<string, string> = {
  peach: COLORS.peachSoft,
  blue: COLORS.cobaltSoft,
  lavender: COLORS.lavenderBrightSoft,
  sage: COLORS.limeSoft,
  yellow: COLORS.yellowSoft,
  pink: COLORS.pinkBrightSoft,
};

function buildWeek(anchor: Date, weekStartsOn: 'mon' | 'sun') {
  const day = anchor.getDay();
  const offset = weekStartsOn === 'sun' ? -day : day === 0 ? -6 : 1 - day;
  const labels = weekStartsOn === 'sun'
    ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return labels.map((label, i) => {
    const d = new Date(anchor);
    d.setDate(anchor.getDate() + offset + i);
    return { iso: formatLocalISO(d), num: d.getDate(), label };
  });
}

export default function PlanScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = width >= DESKTOP_BREAKPOINT;

  const profile = useDayloomStore((s) => s.profile);
  const tasks = useDayloomStore((s) => s.tasks);
  const habits = useDayloomStore((s) => s.habits);
  const blocks = useDayloomStore((s) => s.blocks);
  const toggleTask = useDayloomStore((s) => s.toggleTask);

  const [mode, setMode] = useState<PlanMode>('tasks');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [category, setCategory] = useState<Category | 'all'>('all');

  const todayISO = getTodayISO();
  const week = useMemo(() => buildWeek(new Date(), profile.weekStartsOn), [profile.weekStartsOn]);
  const [selectedISO, setSelectedISO] = useState(todayISO);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      if (status === 'pending' && t.completed) return false;
      if (status === 'completed' && !t.completed) return false;
      if (category !== 'all' && t.category !== category) return false;
      if (q && !t.title.toLowerCase().includes(q) && !t.notes.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tasks, status, category, search]);

  const scheduledEvents = blocks.filter((b) => b.date === selectedISO);
  const dueTasksForDay = tasks.filter((t) => t.dueDate === selectedISO && !t.completed);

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
      {/* Header + Segmented Toggle */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontFamily: FONTS.sansBold, fontSize: 28, color: COLORS.text, letterSpacing: -0.6 }}>Plan</Text>
        <View style={{ flexDirection: 'row', backgroundColor: COLORS.surface, borderRadius: 999, borderWidth: 1.8, borderColor: COLORS.border, padding: 3 }}>
          {(['tasks', 'calendar'] as const).map((m) => {
            const active = mode === m;
            return (
              <Pressable
                key={m}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setMode(m);
                }}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 7,
                  borderRadius: 999,
                  backgroundColor: active ? COLORS.text : 'transparent',
                }}
              >
                <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12, color: active ? COLORS.lime : COLORS.textSec, textTransform: 'capitalize' }}>
                  {m}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {mode === 'tasks' ? (
        <>
          <SketchSearchBar value={search} onChangeText={setSearch} placeholder="Search tasks & notes..." />

          {/* Pending / Completed Filters */}
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {([
              ['all', 'All', COLORS.surface],
              ['pending', 'Pending', COLORS.peachSoft],
              ['completed', 'Completed', COLORS.limeSoft],
            ] as const).map(([key, label, tint]) => {
              const active = status === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => setStatus(key)}
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 7,
                    borderRadius: 999,
                    backgroundColor: active ? COLORS.text : tint,
                    borderWidth: 1.5,
                    borderColor: COLORS.border,
                  }}
                >
                  <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12, color: active ? COLORS.lime : COLORS.text }}>{label}</Text>
                </Pressable>
              );
            })}
          </View>

          {/* Category Filters */}
          <View style={{ flexDirection: 'row', gap: 7, flexWrap: 'wrap' }}>
            {(['all', 'work', 'study', 'personal', 'health'] as const).map((cat) => {
              const active = category === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setCategory(cat)}
                  style={{
                    paddingHorizontal: 11,
                    paddingVertical: 5,
                    borderRadius: 999,
                    backgroundColor: active ? COLORS.cobalt : COLORS.surfaceAlt,
                    borderWidth: 1.2,
                    borderColor: COLORS.border,
                  }}
                >
                  <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 11, color: active ? COLORS.white : COLORS.text, textTransform: 'capitalize' }}>
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {filteredTasks.length === 0 ? (
            <SketchCard bg="#FFE5DA" style={{ alignItems: 'center', gap: 12, paddingVertical: 26 }}>
              <PipMascot size={92} />
              <Text style={{ fontFamily: FONTS.hand, fontSize: 26, color: COLORS.text }}>No tasks here yet!</Text>
              <Text style={{ fontFamily: FONTS.sans, fontSize: 12.5, color: COLORS.textSec, textAlign: 'center', maxWidth: 260 }}>
                Add tasks with priorities and subtasks — they automatically show up on Today too.
              </Text>
              <SketchButton label="+ Create Task" variant="lime" onPress={() => router.push('/create-task')} />
            </SketchCard>
          ) : (
            <View style={{ gap: 10 }}>
              {filteredTasks.map((t) => (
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
                      paddingVertical: 13,
                      gap: 12,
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
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={{ fontFamily: FONTS.sansBold, fontSize: 14.5, color: t.completed ? COLORS.textMuted : COLORS.text, textDecorationLine: t.completed ? 'line-through' : 'none' }}>
                        {t.title}
                      </Text>
                      <Text style={{ fontFamily: FONTS.sans, fontSize: 11.5, color: COLORS.textSec }}>
                        {t.dueLabel} · {t.priority} priority
                      </Text>
                    </View>
                  </View>
                  <TagPill variant={t.category} />
                </Pressable>
              ))}
            </View>
          )}

          {/* Compact Upcoming Events bridge */}
          <SketchCard bg={COLORS.cobaltSoft} style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: FONTS.sansBold, fontSize: 13.5, color: COLORS.text }}>Upcoming on schedule</Text>
              <Pressable onPress={() => setMode('calendar')} hitSlop={8}>
                <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12, color: COLORS.cobalt }}>View calendar →</Text>
              </Pressable>
            </View>
            {blocks.length === 0 ? (
              <Text style={{ fontFamily: FONTS.sans, fontSize: 12.5, color: COLORS.textSec }}>No events scheduled yet.</Text>
            ) : (
              blocks.slice(0, 3).map((b) => (
                <View key={b.id} style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 10, borderRadius: 12, backgroundColor: COLORS.surface, borderWidth: 1.4, borderColor: COLORS.border }}>
                  <Text style={{ fontFamily: FONTS.sansBold, fontSize: 12.5, color: COLORS.text }}>{b.title}</Text>
                  <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.textSec }}>{b.timeLabel}</Text>
                </View>
              ))
            )}
          </SketchCard>
        </>
      ) : (
        <>
          {/* Week Strip */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 6 }}>
            {week.map((d) => {
              const selected = d.iso === selectedISO;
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
                    backgroundColor: selected ? COLORS.text : COLORS.surface,
                    borderWidth: selected ? 2 : 1.4,
                    borderColor: COLORS.border,
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 2,
                  }}
                >
                  <Text style={{ fontFamily: FONTS.sansBold, fontSize: 14, color: selected ? COLORS.white : COLORS.text }}>{d.num}</Text>
                  <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 10.5, color: selected ? COLORS.lime : COLORS.textSec }}>{d.label}</Text>
                </Pressable>
              );
            })}
          </View>

          {/* Daily Schedule Timeline */}
          <View style={{ gap: 10 }}>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 15, color: COLORS.text }}>
              Timeline · {selectedISO === todayISO ? 'Today' : selectedISO}
            </Text>
            {scheduledEvents.length === 0 && dueTasksForDay.length === 0 && habits.length === 0 ? (
              <SketchCard bg={COLORS.pinkBrightSoft} style={{ alignItems: 'center', gap: 10, paddingVertical: 24 }}>
                <SketchIcon name="planner" size={32} />
                <Text style={{ fontFamily: FONTS.hand, fontSize: 25, color: COLORS.text }}>Your day is wide open!</Text>
                <Text style={{ fontFamily: FONTS.sans, fontSize: 12.5, color: COLORS.textSec, textAlign: 'center' }}>
                  Schedule tasks, habits, or focus blocks right onto your timeline.
                </Text>
                <SketchButton label="+ Add Event" variant="pink" onPress={() => router.push('/create-event')} />
              </SketchCard>
            ) : (
              <>
                {scheduledEvents.map((b) => (
                  <View key={b.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Text style={{ width: 58, fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.textSec }}>{b.timeLabel}</Text>
                    <View style={[{ flex: 1, padding: 14, borderRadius: 18, backgroundColor: BLOCK_COLORS[b.tint] ?? COLORS.lavenderBrightSoft, borderWidth: 1.8, borderColor: COLORS.border }, sketchShadow(2, 2, 0.12)]}>
                      <Text style={{ fontFamily: FONTS.sansBold, fontSize: 14, color: COLORS.text }}>{b.title}</Text>
                      <Text style={{ fontFamily: FONTS.sans, fontSize: 11.5, color: COLORS.textSec }}>
                        {b.durationLabel}{b.linkedLabel ? ` · ${b.linkedLabel}` : ''}
                      </Text>
                    </View>
                  </View>
                ))}
                {dueTasksForDay.map((t) => (
                  <Pressable key={`due-${t.id}`} onPress={() => router.push(`/task/${t.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Text style={{ width: 58, fontFamily: FONTS.mono, fontSize: 10.5, color: COLORS.cobalt }}>TASK</Text>
                    <View style={{ flex: 1, padding: 12, borderRadius: 16, backgroundColor: COLORS.lavenderBrightSoft, borderWidth: 1.6, borderColor: COLORS.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={{ fontFamily: FONTS.sansBold, fontSize: 13, color: COLORS.text }}>{t.title}</Text>
                      <TagPill variant={t.category} />
                    </View>
                  </Pressable>
                ))}
                {habits.map((h) => (
                  <Pressable key={`hab-${h.id}`} onPress={() => router.push(`/habit/${h.id}` as never)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Text style={{ width: 58, fontFamily: FONTS.mono, fontSize: 10.5, color: COLORS.limeInk }}>HABIT</Text>
                    <View style={{ flex: 1, padding: 12, borderRadius: 16, backgroundColor: h.completedToday ? COLORS.lime : COLORS.limeSoft, borderWidth: 1.6, borderColor: COLORS.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={{ fontFamily: FONTS.sansBold, fontSize: 13, color: COLORS.text }}>{h.title}</Text>
                      <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.textSec }}>{h.reminderTime}</Text>
                    </View>
                  </Pressable>
                ))}
                <SketchButton label="+ Add Schedule Block" variant="secondary" icon="plus" onPress={() => router.push('/create-event')} />
              </>
            )}
          </View>
        </>
      )}
    </ScrollView>
  );
}
