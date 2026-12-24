// Screen 07 — Create Task Form (M07, Zod-validated)
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { COLORS, FONTS } from '@/theme/tokens';
import { createTaskSchema, formatLocalISO } from '@/lib/validation';
import { useDayloomStore } from '@/store/useDayloomStore';
import type { Category, Priority } from '@/types';
import { SketchButton } from '@/components/ui/SketchUI';

const PRIORITIES: readonly Priority[] = ['low', 'medium', 'high'];
const CATEGORIES: readonly Category[] = ['work', 'study', 'personal', 'health'];

export default function CreateTaskScreen() {
  const router = useRouter();
  const addTask = useDayloomStore((s) => s.addTask);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [category, setCategory] = useState<Category>('work');
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    const parsed = createTaskSchema.safeParse({
      title,
      notes,
      priority,
      category,
      dueDate: formatLocalISO(),
      dueLabel: 'Today',
      subtasks: [],
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check task details.');
      return;
    }
    addTask(parsed.data);
    router.back();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, maxWidth: 520, width: '100%', alignSelf: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={() => router.back()}>
            <Text style={{ fontFamily: FONTS.sansSemi, fontSize: 14, color: COLORS.textSec }}>Cancel</Text>
          </Pressable>
          <Text style={{ fontFamily: FONTS.hand, fontSize: 26, color: COLORS.text }}>New Task</Text>
          <View style={{ width: 44 }} />
        </View>

        <View style={{ gap: 6 }}>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.textSec }}>TASK TITLE</Text>
          <TextInput value={title} onChangeText={(v) => { setTitle(v); setError(null); }} placeholder="e.g. Finish API documentation" placeholderTextColor={COLORS.textMuted} style={{ height: 48, borderRadius: 14, backgroundColor: COLORS.surface, borderWidth: 1.8, borderColor: COLORS.border, paddingHorizontal: 14, fontFamily: FONTS.sansMedium, fontSize: 14, color: COLORS.text }} />
          {error && <Text style={{ fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.pinkInk }}>{error}</Text>}
        </View>

        <View style={{ gap: 6 }}>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.textSec }}>NOTES</Text>
          <TextInput value={notes} onChangeText={setNotes} multiline placeholder="Details or checklist reminders..." placeholderTextColor={COLORS.textMuted} style={{ minHeight: 82, borderRadius: 14, backgroundColor: COLORS.surface, borderWidth: 1.5, borderColor: COLORS.borderSoft, padding: 12, fontFamily: FONTS.sans, fontSize: 13.5, color: COLORS.text, textAlignVertical: 'top' }} />
        </View>

        <View style={{ gap: 7 }}>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.textSec }}>PRIORITY</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {PRIORITIES.map((p) => {
              const active = priority === p;
              return (
                <Pressable key={p} onPress={() => setPriority(p)} style={{ flex: 1, height: 40, borderRadius: 12, backgroundColor: active ? COLORS.yellowSoft : COLORS.surface, borderWidth: active ? 1.8 : 1.3, borderColor: active ? COLORS.border : COLORS.borderSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: active ? FONTS.sansBold : FONTS.sansSemi, fontSize: 13, color: active ? COLORS.yellowInk : COLORS.textSec, textTransform: 'capitalize' }}>{p}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ gap: 7 }}>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 11, color: COLORS.textSec }}>CATEGORY</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {CATEGORIES.map((c) => {
              const active = category === c;
              return (
                <Pressable key={c} onPress={() => setCategory(c)} style={{ height: 34, paddingHorizontal: 14, borderRadius: 17, backgroundColor: active ? COLORS.blueSoft : COLORS.surface, borderWidth: active ? 1.7 : 1.2, borderColor: active ? COLORS.border : COLORS.borderSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: active ? FONTS.sansBold : FONTS.sans, fontSize: 12.5, color: active ? COLORS.blueInk : COLORS.textSec, textTransform: 'capitalize' }}>{c}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <SketchButton label="Save Task" icon="check" onPress={handleSave} className="mt-4" />
      </ScrollView>
    </SafeAreaView>
  );
}
