// Screen 02 — Task Management (M02 Mobile / W02 Desktop Web with live Task Inspector)
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, DESKTOP_BREAKPOINT, FONTS } from '@/theme/tokens';
import { useDayloomStore } from '@/store/useDayloomStore';
import type { TaskFilter } from '@/types';
import { SketchIcon } from '@/components/doodles/SketchIcons';
import { SketchButton, SketchCard, SketchCheckbox, SketchSearchBar, StickyNote, TagPill } from '@/components/ui/SketchUI';

const FILTERS: readonly { id: TaskFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'today', label: 'Today' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'completed', label: 'Done' },
];

export default function TasksScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = width >= DESKTOP_BREAKPOINT;
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [query, setQuery] = useState('');

  const tasks = useDayloomStore((s) => s.tasks);
  const selectedTaskId = useDayloomStore((s) => s.selectedTaskId);
  const toggleTask = useDayloomStore((s) => s.toggleTask);
  const toggleSubtask = useDayloomStore((s) => s.toggleSubtask);
  const selectTask = useDayloomStore((s) => s.selectTask);

  const todayISO = new Date().toISOString().slice(0, 10);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks.filter((t) => {
      if (q && !t.title.toLowerCase().includes(q)) return false;
      if (filter === 'today') return t.dueDate === todayISO && !t.completed;
      if (filter === 'upcoming') return t.dueDate > todayISO && !t.completed;
      if (filter === 'overdue') return t.overdue;
      if (filter === 'completed') return t.completed;
      return true;
    });
  }, [tasks, filter, query, todayISO]);

  const inspected = tasks.find((t) => t.id === selectedTaskId) ?? filtered[0] ?? null;

  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: COLORS.bg }}>
      <ScrollView contentContainerStyle={{ padding: isDesktop ? 28 : 18, gap: 14, paddingBottom: 40 }} style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: isDesktop ? 32 : 28, color: COLORS.text }}>Tasks</Text>
            {isDesktop && <Text style={{ fontFamily: FONTS.sans, fontSize: 13, color: COLORS.textSec }}>{tasks.filter((t) => !t.completed).length} active • {tasks.filter((t) => t.overdue).length} overdue</Text>}
          </View>
          <Pressable onPress={() => router.push('/create-task')} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.border, alignItems: 'center', justifyContent: 'center' }}>
            <SketchIcon name="plus" size={20} color={COLORS.surface} strokeWidth={2.4} />
          </Pressable>
        </View>

        <SketchSearchBar value={query} onChangeText={setQuery} />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {FILTERS.map((f) => {
            const active = filter === f.id;
            const isOver = f.id === 'overdue';
            return (
              <Pressable
                key={f.id}
                onPress={() => setFilter(f.id)}
                style={{ height: 32, paddingHorizontal: 14, borderRadius: 16, backgroundColor: active ? COLORS.border : isOver ? COLORS.pinkSoft : COLORS.surfaceAlt, borderWidth: 1.2, borderColor: active || isOver ? COLORS.border : COLORS.borderSoft, alignItems: 'center', justifyContent: 'center' }}
              >
                <Text style={{ fontFamily: FONTS.sansSemi, fontSize: 12, color: active ? COLORS.surface : isOver ? COLORS.pinkInk : COLORS.text }}>{f.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={{ gap: 9 }}>
          {filtered.length === 0 ? (
            <SketchCard bg={COLORS.bgSoft} style={{ alignItems: 'center', paddingVertical: 28, gap: 6 }}>
              <SketchIcon name="sparkle" size={26} />
              <Text style={{ fontFamily: FONTS.hand, fontSize: 23, color: COLORS.text }}>No tasks here yet!</Text>
              <Text style={{ fontFamily: FONTS.sans, fontSize: 12.5, color: COLORS.textSec }}>Tap + to create your first task.</Text>
            </SketchCard>
          ) : (
            filtered.map((t) => {
              const isSel = isDesktop && t.id === inspected?.id;
              return (
                <Pressable
                  key={t.id}
                  onPress={() => (isDesktop ? selectTask(t.id) : router.push(`/task/${t.id}`))}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 12, paddingHorizontal: 12, borderRadius: 15, backgroundColor: isSel ? COLORS.peachSoft : t.completed ? COLORS.bgSoft : COLORS.surface, borderWidth: isSel ? 2 : 1.4, borderColor: isSel ? COLORS.border : t.overdue ? COLORS.pink : COLORS.borderSoft }}
                >
                  <SketchCheckbox checked={t.completed} onPress={() => toggleTask(t.id)} />
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={{ fontFamily: t.completed ? FONTS.sans : FONTS.sansSemi, fontSize: 13.5, color: t.completed ? COLORS.textSec : COLORS.text, textDecorationLine: t.completed ? 'line-through' : 'none' }}>{t.title}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                      <TagPill variant={t.overdue ? 'overdue' : t.category} />
                      <Text style={{ fontFamily: FONTS.mono, fontSize: 10.5, color: t.overdue ? COLORS.pinkInk : COLORS.textSec }}>{t.dueLabel}</Text>
                    </View>
                  </View>
                  <SketchIcon name="more" size={16} color={COLORS.textSec} />
                </Pressable>
              );
            })
          )}
        </View>

        {!isDesktop && <StickyNote title="You're doing great!" subtitle="Keep going! ♡" bg={COLORS.peachSoft} rotate="-1.1deg" />}
      </ScrollView>

      {isDesktop && inspected && (
        <View style={{ width: 336, backgroundColor: COLORS.bgSoft, borderLeftWidth: 1.5, borderLeftColor: COLORS.borderSoft, padding: 22, gap: 16 }}>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 12, color: COLORS.textSec }}>TASK INSPECTOR</Text>
          <SketchCard style={{ gap: 10 }}>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 18, color: COLORS.text }}>{inspected.title}</Text>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              <TagPill variant={inspected.category} />
              {inspected.priority === 'high' && <TagPill variant="overdue" labelOverride="High Priority" />}
            </View>
            <Text style={{ fontFamily: FONTS.sans, fontSize: 12.5, color: COLORS.textSec, lineHeight: 18 }}>{inspected.notes || 'No notes yet.'}</Text>
          </SketchCard>
          {inspected.subtasks.length > 0 && (
            <View style={{ gap: 8 }}>
              <Text style={{ fontFamily: FONTS.sansBold, fontSize: 13, color: COLORS.text }}>
                Subtasks ({inspected.subtasks.filter((s) => s.completed).length}/{inspected.subtasks.length})
              </Text>
              {inspected.subtasks.map((s) => (
                <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 9, padding: 9, borderRadius: 11, backgroundColor: COLORS.surface, borderWidth: 1.2, borderColor: COLORS.borderSoft }}>
                  <SketchCheckbox checked={s.completed} onPress={() => toggleSubtask(inspected.id, s.id)} size={18} />
                  <Text style={{ fontFamily: FONTS.sans, fontSize: 12.5, color: s.completed ? COLORS.textSec : COLORS.text, textDecorationLine: s.completed ? 'line-through' : 'none' }}>{s.title}</Text>
                </View>
              ))}
            </View>
          )}
          <View style={{ flex: 1 }} />
          <SketchButton label="Schedule on Planner" variant="peach" icon="planner" onPress={() => router.push('/create-event')} />
        </View>
      )}
    </View>
  );
}
