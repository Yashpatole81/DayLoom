// Screen 04 — Daily Planner (M04 Mobile / W04 Desktop Web with unscheduled tray)
import React from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, DESKTOP_BREAKPOINT, FONTS } from '@/theme/tokens';
import { useDayloomStore } from '@/store/useDayloomStore';
import { SketchIcon } from '@/components/doodles/SketchIcons';
import { SketchCard, StickyNote, TagPill } from '@/components/ui/SketchUI';

const TINT_BG = {
  peach: COLORS.peachSoft,
  blue: COLORS.blueSoft,
  lavender: COLORS.lavenderSoft,
  sage: COLORS.sageSoft,
  yellow: COLORS.yellowSoft,
  pink: COLORS.pinkSoft,
} as const;

const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17];
const ROW_H = 62;

export default function PlannerScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = width >= DESKTOP_BREAKPOINT;

  const blocks = useDayloomStore((s) => s.blocks);
  const tasks = useDayloomStore((s) => s.tasks);
  const unscheduled = tasks.filter((t) => !t.completed).slice(0, 3);

  const fmtHour = (h: number) => (h === 12 ? '12 PM' : h > 12 ? `${h - 12} PM` : `${h} AM`);
  const today = new Date();
  const dateHeader = today.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const weekDays = (() => {
    const start = new Date(today);
    start.setDate(today.getDate() - ((today.getDay() + 6) % 7));
    return ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((letter, idx) => {
      const d = new Date(start);
      d.setDate(start.getDate() + idx);
      return { letter, num: String(d.getDate()), isToday: d.toDateString() === today.toDateString() };
    });
  })();

  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: COLORS.bg }}>
      <ScrollView contentContainerStyle={{ padding: isDesktop ? 28 : 18, gap: 14, paddingBottom: 40 }} style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <SketchIcon name="planner" size={23} />
            <Text style={{ fontFamily: FONTS.sansBold, fontSize: isDesktop ? 32 : 26, color: COLORS.text }}>Planner</Text>
          </View>
          <Pressable onPress={() => router.push('/create-event')} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.surface, borderWidth: 1.7, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' }}>
            <SketchIcon name="plus" size={19} />
          </Pressable>
        </View>

        <View style={{ height: 44, borderRadius: 16, backgroundColor: COLORS.surface, borderWidth: 1.6, borderColor: COLORS.border, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <SketchIcon name="chevronLeft" size={18} />
          <Text style={{ fontFamily: FONTS.sansBold, fontSize: 16, color: COLORS.text }}>{dateHeader}</Text>
          <SketchIcon name="chevronRight" size={18} />
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {weekDays.map((wd) => (
            <View key={`${wd.letter}-${wd.num}`} style={{ width: isDesktop ? 64 : 44, height: 50, borderRadius: 14, backgroundColor: wd.isToday ? COLORS.border : COLORS.bgSoft, borderWidth: 1.4, borderColor: wd.isToday ? COLORS.border : COLORS.borderSoft, alignItems: 'center', justifyContent: 'center', gap: 2 }}>
              <Text style={{ fontFamily: FONTS.sans, fontSize: 10, color: wd.isToday ? COLORS.peachSoft : COLORS.textSec }}>{wd.letter}</Text>
              <Text style={{ fontFamily: FONTS.sansBold, fontSize: 13.5, color: wd.isToday ? COLORS.surface : COLORS.text }}>{wd.num}</Text>
            </View>
          ))}
        </View>

        <SketchCard style={{ padding: 14, minHeight: HOURS.length * ROW_H + 16 }}>
          <View style={{ position: 'relative', height: HOURS.length * ROW_H }}>
            {HOURS.map((h, i) => (
              <View key={h} style={{ position: 'absolute', left: 0, right: 0, top: i * ROW_H, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ width: 44, fontFamily: FONTS.mono, fontSize: 10.5, color: COLORS.textSec }}>{fmtHour(h)}</Text>
                <View style={{ flex: 1, height: 1, backgroundColor: COLORS.borderSoft }} />
              </View>
            ))}

            <View style={{ position: 'absolute', left: 48, right: 0, top: 2.6 * ROW_H, flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.peach, borderWidth: 1.2, borderColor: COLORS.border }} />
              <View style={{ flex: 1, height: 1.6, backgroundColor: COLORS.peach }} />
            </View>

            {blocks.length === 0 ? (
              <View style={{ position: 'absolute', left: 56, right: 12, top: 80, padding: 20, borderRadius: 16, backgroundColor: COLORS.bgSoft, borderWidth: 1.4, borderColor: COLORS.borderSoft, borderStyle: 'dashed', alignItems: 'center', gap: 6 }}>
                <SketchIcon name="clock" size={24} color={COLORS.textSec} />
                <Text style={{ fontFamily: FONTS.hand, fontSize: 21, color: COLORS.text }}>Your day is wide open!</Text>
                <Text style={{ fontFamily: FONTS.sans, fontSize: 12, color: COLORS.textSec }}>Tap + above to block time on your schedule.</Text>
              </View>
            ) : (
              blocks.map((b) => {
                const top = Math.max(0, (b.startHour - 9) * ROW_H + 10);
                const height = Math.max(46, b.durationHours * ROW_H - 8);
                return (
                  <View
                    key={b.id}
                    style={{ position: 'absolute', left: 56, right: 4, top, height, borderRadius: 14, backgroundColor: TINT_BG[b.tint], borderWidth: 1.6, borderColor: COLORS.border, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                      <SketchIcon name={b.icon} size={18} />
                      <View style={{ flex: 1 }}>
                        <Text numberOfLines={1} style={{ fontFamily: FONTS.sansBold, fontSize: 13.5, color: COLORS.text }}>{b.title}</Text>
                        <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.textSec }}>{b.timeLabel} • {b.durationLabel}{b.linkedLabel ? ` • ${b.linkedLabel}` : ''}</Text>
                      </View>
                    </View>
                    <SketchIcon name="more" size={16} color={COLORS.textSec} />
                  </View>
                );
              })
            )}
          </View>
        </SketchCard>
      </ScrollView>

      {isDesktop && (
        <View style={{ width: 320, backgroundColor: COLORS.bgSoft, borderLeftWidth: 1.5, borderLeftColor: COLORS.borderSoft, padding: 22, gap: 14 }}>
          <Text style={{ fontFamily: FONTS.monoBold, fontSize: 12, color: COLORS.textSec }}>UNSCHEDULED TASKS</Text>
          {unscheduled.map((t) => (
            <Pressable key={t.id} onPress={() => router.push('/create-event')} style={{ padding: 12, borderRadius: 14, backgroundColor: COLORS.surface, borderWidth: 1.4, borderColor: COLORS.borderSoft, gap: 5 }}>
              <Text style={{ fontFamily: FONTS.sansSemi, fontSize: 13, color: COLORS.text }}>{t.title}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                <TagPill variant={t.category} />
                <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.textSec }}>Tap to schedule</Text>
              </View>
            </Pressable>
          ))}
          <View style={{ flex: 1 }} />
          <StickyNote title="Leave 15m buffers!" subtitle="Breathing room keeps the day calm." bg={COLORS.sageSoft} rotate="1deg" />
        </View>
      )}
    </View>
  );
}
