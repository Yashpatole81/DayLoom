// Screen 02b — Task Details (M02b)
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { COLORS, FONTS } from '@/theme/tokens';
import { useDayloomStore } from '@/store/useDayloomStore';
import { SketchIcon } from '@/components/doodles/SketchIcons';
import { SketchButton, SketchCard, SketchCheckbox, TagPill } from '@/components/ui/SketchUI';

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const task = useDayloomStore((s) => s.tasks.find((t) => t.id === id));
  const toggleTask = useDayloomStore((s) => s.toggleTask);
  const toggleSubtask = useDayloomStore((s) => s.toggleSubtask);

  if (!task) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text style={{ fontFamily: FONTS.hand, fontSize: 26, color: COLORS.text }}>Task not found</Text>
        <SketchButton label="Go Back" onPress={() => router.back()} className="mt-4" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 15, maxWidth: 540, width: '100%', alignSelf: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <SketchIcon name="arrowLeft" size={20} />
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 16, color: COLORS.text }}>Task Details</Text>
          </Pressable>
          <SketchIcon name="more" size={20} />
        </View>

        <SketchCard style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
            <SketchCheckbox checked={task.completed} onPress={() => toggleTask(task.id)} size={24} />
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={{ fontFamily: FONTS.sansBold, fontSize: 19, color: COLORS.text, textDecorationLine: task.completed ? 'line-through' : 'none' }}>{task.title}</Text>
              <View style={{ flexDirection: 'row', gap: 7 }}>
                <TagPill variant={task.category} />
                {task.priority === 'high' && <TagPill variant="overdue" labelOverride="High Priority" />}
              </View>
            </View>
          </View>
          <Text style={{ fontFamily: FONTS.sans, fontSize: 13.5, color: COLORS.textSec, lineHeight: 20 }}>{task.notes || 'No notes added yet.'}</Text>
        </SketchCard>

        <SketchCard style={{ gap: 11 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: FONTS.sans, fontSize: 13, color: COLORS.textSec }}>Due Date</Text>
            <Text style={{ fontFamily: FONTS.monoBold, fontSize: 12.5, color: COLORS.text }}>{task.dueLabel}</Text>
          </View>
          {task.reminderTime && (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: 9, borderTopWidth: 1, borderTopColor: COLORS.borderSoft }}>
              <Text style={{ fontFamily: FONTS.sans, fontSize: 13, color: COLORS.textSec }}>Reminder</Text>
              <Text style={{ fontFamily: FONTS.monoBold, fontSize: 12.5, color: COLORS.text }}>{task.reminderTime}</Text>
            </View>
          )}
        </SketchCard>

        {task.subtasks.length > 0 && (
          <View style={{ gap: 8 }}>
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: 14, color: COLORS.text }}>
              Subtasks ({task.subtasks.filter((s) => s.completed).length} / {task.subtasks.length})
            </Text>
            {task.subtasks.map((s) => (
              <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 11, borderRadius: 13, backgroundColor: s.completed ? COLORS.bgSoft : COLORS.surface, borderWidth: 1.3, borderColor: COLORS.borderSoft }}>
                <SketchCheckbox checked={s.completed} onPress={() => toggleSubtask(task.id, s.id)} size={19} />
                <Text style={{ fontFamily: FONTS.sans, fontSize: 13, color: s.completed ? COLORS.textSec : COLORS.text, textDecorationLine: s.completed ? 'line-through' : 'none' }}>{s.title}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
          <SketchButton label="Schedule Today" variant="secondary" icon="planner" onPress={() => router.push('/create-event')} className="flex-1" />
          <SketchButton label={task.completed ? 'Mark Active' : 'Mark Done'} variant="peach" icon="check" onPress={() => toggleTask(task.id)} className="flex-1" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
