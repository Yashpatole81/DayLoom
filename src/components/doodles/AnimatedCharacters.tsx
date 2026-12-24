// Original DayLoom Animated Characters — 100% unique shapes, silhouettes, and colors
// (Loomi: Teal Arch/Cloud · Pip: Coral Acorn/Teardrop · Nori: Butter Kite/Diamond · Mochi: Lilac Twin-Pebble w/ Glasses)
// Pure UI-thread Reanimated transform/opacity loops honoring useReducedMotion().
import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Line, Path, Polygon, Rect } from 'react-native-svg';
import { COLORS, FONTS } from '@/theme/tokens';
import type { HabitIconName } from '@/types';

const SINE = Easing.inOut(Easing.sin);

export type CharacterKind = 'loomi' | 'pip' | 'nori' | 'mochi';

export interface CharacterMeta {
  readonly kind: CharacterKind;
  readonly name: string;
  readonly role: string;
  readonly color: string;
  readonly cardBg: string;
}

export const CHARACTER_META: readonly CharacterMeta[] = [
  { kind: 'loomi', name: 'Loomi', role: 'Day companion', color: '#66D4C2', cardBg: '#DDF8F2' },
  { kind: 'pip', name: 'Pip', role: 'Task helper', color: '#FF8A65', cardBg: '#FFE5DA' },
  { kind: 'nori', name: 'Nori', role: 'Habit spark', color: '#FFD659', cardBg: '#FFF5CC' },
  { kind: 'mochi', name: 'Mochi', role: 'Calm focus', color: '#B6A4FF', cardBg: '#ECE7FF' },
];

export function getCharacterMeta(kind: CharacterKind): CharacterMeta {
  return CHARACTER_META.find((c) => c.kind === kind) ?? CHARACTER_META[0];
}

export function getCharacterForHabit(icon: HabitIconName): { kind: CharacterKind; bg: string; ink: string } {
  switch (icon) {
    case 'dumbbell':
    case 'code':
      return { kind: 'pip', bg: '#FFE5DA', ink: COLORS.text };
    case 'sun':
    case 'music':
      return { kind: 'nori', bg: '#FFF5CC', ink: COLORS.text };
    case 'book':
    case 'leaf':
      return { kind: 'mochi', bg: '#ECE7FF', ink: COLORS.text };
    case 'droplet':
    case 'heart':
    default:
      return { kind: 'loomi', bg: '#DDF8F2', ink: COLORS.text };
  }
}

// 1. LOOMI — Seafoam Teal Arch / Cloud Spool with scarf tail & sprout leaf
export function LoomiMascot({ size = 160, paused = false }: { size?: number; paused?: boolean }) {
  const reduced = useReducedMotion();
  const bob = useSharedValue(0);
  const sway = useSharedValue(0);
  const blink = useSharedValue(1);

  useEffect(() => {
    if (reduced || paused) {
      bob.value = 0;
      sway.value = 0;
      blink.value = 1;
      return;
    }
    bob.value = withRepeat(
      withSequence(withTiming(-6, { duration: 1550, easing: SINE }), withTiming(4, { duration: 1550, easing: SINE })),
      -1,
      true
    );
    sway.value = withRepeat(
      withSequence(withTiming(-2.4, { duration: 2000, easing: SINE }), withTiming(2.4, { duration: 2000, easing: SINE })),
      -1,
      true
    );
    blink.value = withRepeat(
      withSequence(
        withDelay(2700, withTiming(0.14, { duration: 90 })),
        withTiming(1, { duration: 120 }),
        withDelay(900, withTiming(1, { duration: 10 }))
      ),
      -1,
      false
    );
  }, [reduced, paused, bob, sway, blink]);

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bob.value }, { rotate: `${sway.value}deg` }],
  }));
  const eyeStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: blink.value }],
    position: 'absolute',
    left: size * 0.36,
    top: size * 0.44,
    width: size * 0.28,
    height: size * 0.09,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  }));
  const dotW = Math.max(4, size * 0.055);
  const dotH = Math.max(5, size * 0.072);

  return (
    <Animated.View style={[{ width: size, height: size }, bodyStyle]}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        {/* Little crown leaf */}
        <Path d="M100 46 Q94 22 116 18 Q122 36 100 46 Z" fill="#A5E68B" stroke={COLORS.text} strokeWidth={3} strokeLinejoin="round" />
        <Path d="M100 46 Q84 30 74 34" stroke={COLORS.text} strokeWidth={3} fill="none" strokeLinecap="round" />
        {/* Side stubby waving arms */}
        <Path d="M46 112 Q24 98 22 116" stroke={COLORS.text} strokeWidth={4} fill="none" strokeLinecap="round" />
        <Circle cx={22} cy={118} r={6} fill="#66D4C2" stroke={COLORS.text} strokeWidth={2.5} />
        <Path d="M154 112 Q176 96 178 114" stroke={COLORS.text} strokeWidth={4} fill="none" strokeLinecap="round" />
        <Circle cx={178} cy={116} r={6} fill="#66D4C2" stroke={COLORS.text} strokeWidth={2.5} />
        {/* Tiny feet */}
        <Ellipse cx={76} cy={170} rx={12} ry={8} fill="#1E293B" stroke={COLORS.text} strokeWidth={2.5} />
        <Ellipse cx={124} cy={170} rx={12} ry={8} fill="#1E293B" stroke={COLORS.text} strokeWidth={2.5} />
        {/* Soft arch cloud body */}
        <Path
          d="M48 134 C42 82, 58 44, 100 44 C142 44, 158 82, 152 134 C156 154, 140 166, 100 166 C60 166, 44 154, 48 134 Z"
          fill="#66D4C2"
          stroke={COLORS.text}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        {/* Cozy cream scarf + bookmark tail */}
        <Path d="M52 126 Q100 142 148 126 L144 140 Q100 156 56 140 Z" fill="#FFF7E6" stroke={COLORS.text} strokeWidth={2.8} strokeLinejoin="round" />
        <Path d="M126 138 L138 164 L124 158 L114 166 Z" fill="#FF8A65" stroke={COLORS.text} strokeWidth={2.6} strokeLinejoin="round" />
        {/* Rosy cheeks + gentle smile */}
        <Ellipse cx={68} cy={106} rx={8} ry={5} fill="#FF9E8A" opacity={0.75} />
        <Ellipse cx={132} cy={106} rx={8} ry={5} fill="#FF9E8A" opacity={0.75} />
        <Path d="M88 108 Q100 120 112 108" stroke={COLORS.text} strokeWidth={3.2} fill="none" strokeLinecap="round" />
      </Svg>
      <Animated.View style={eyeStyle} pointerEvents="none">
        <View style={{ width: dotW, height: dotH, borderRadius: dotW, backgroundColor: COLORS.text }} />
        <View style={{ width: dotW, height: dotH, borderRadius: dotW, backgroundColor: COLORS.text }} />
      </Animated.View>
    </Animated.View>
  );
}

// 2. PIP — Coral Tangerine Acorn / Teardrop Pebble holding a tiny flag
export function PipMascot({ size = 140, paused = false }: { size?: number; paused?: boolean }) {
  const reduced = useReducedMotion();
  const hop = useSharedValue(0);
  const tilt = useSharedValue(0);

  useEffect(() => {
    if (reduced || paused) {
      hop.value = 0;
      tilt.value = 0;
      return;
    }
    hop.value = withRepeat(
      withSequence(withTiming(-7, { duration: 720, easing: SINE }), withTiming(0, { duration: 720, easing: SINE })),
      -1,
      true
    );
    tilt.value = withRepeat(
      withSequence(withTiming(-3.5, { duration: 960, easing: SINE }), withTiming(3.5, { duration: 960, easing: SINE })),
      -1,
      true
    );
  }, [reduced, paused, hop, tilt]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: hop.value }, { rotate: `${tilt.value}deg` }],
  }));

  return (
    <Animated.View style={[{ width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        {/* Little ground legs */}
        <Path d="M80 156 L74 180 M120 156 L126 180" stroke={COLORS.text} strokeWidth={4} strokeLinecap="round" />
        <Ellipse cx={69} cy={182} rx={9} ry={5} fill={COLORS.text} />
        <Ellipse cx={131} cy={182} rx={9} ry={5} fill={COLORS.text} />
        {/* Tiny flag pole in right hand */}
        <Line x1={164} y1={58} x2={164} y2={140} stroke={COLORS.text} strokeWidth={3.2} strokeLinecap="round" />
        <Polygon points="164,58 192,70 164,84" fill="#FFD659" stroke={COLORS.text} strokeWidth={2.6} strokeLinejoin="round" />
        <Path d="M142 122 Q156 120 164 116" stroke={COLORS.text} strokeWidth={3.8} fill="none" strokeLinecap="round" />
        {/* Left waving hand */}
        <Path d="M56 118 Q36 106 32 124" stroke={COLORS.text} strokeWidth={3.8} fill="none" strokeLinecap="round" />
        {/* Acorn teardrop body */}
        <Path
          d="M100 40 C66 48, 46 88, 52 126 C56 150, 76 164, 100 164 C124 164, 144 150, 148 126 C154 88, 134 48, 100 40 Z"
          fill="#FF8A65"
          stroke={COLORS.text}
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
        {/* Cozy acorn cap */}
        <Path
          d="M46 84 C48 48, 72 34, 100 34 C128 34, 152 48, 154 84 Q100 98 46 84 Z"
          fill="#FFF0D4"
          stroke={COLORS.text}
          strokeWidth={3.4}
          strokeLinejoin="round"
        />
        <Path d="M100 34 Q106 16 118 18" stroke={COLORS.text} strokeWidth={4} fill="none" strokeLinecap="round" />
        {/* Hatch lines on cap */}
        <Path d="M74 44 L80 82 M100 36 L100 88 M126 44 L120 82" stroke={COLORS.text} strokeWidth={1.6} opacity={0.3} strokeLinecap="round" />
        {/* Cheerful eyes & smile */}
        <Circle cx={82} cy={112} r={5} fill={COLORS.text} />
        <Circle cx={118} cy={112} r={5} fill={COLORS.text} />
        <Path d="M90 128 Q102 138 112 126" stroke={COLORS.text} strokeWidth={3} fill="none" strokeLinecap="round" />
        <Circle cx={72} cy={124} r={5.5} fill="#FFD659" opacity={0.75} />
        <Circle cx={128} cy={124} r={5.5} fill="#FFD659" opacity={0.75} />
      </Svg>
    </Animated.View>
  );
}

// 3. NORI — Butter Gold Rounded Diamond / Kite with ribbon tails
export function NoriMascot({ size = 140, paused = false }: { size?: number; paused?: boolean }) {
  const reduced = useReducedMotion();
  const glide = useSharedValue(0);
  const rock = useSharedValue(0);

  useEffect(() => {
    if (reduced || paused) {
      glide.value = 0;
      rock.value = 0;
      return;
    }
    glide.value = withRepeat(
      withSequence(withTiming(-6, { duration: 1300, easing: SINE }), withTiming(5, { duration: 1300, easing: SINE })),
      -1,
      true
    );
    rock.value = withRepeat(
      withSequence(withTiming(-4, { duration: 1700, easing: SINE }), withTiming(4, { duration: 1700, easing: SINE })),
      -1,
      true
    );
  }, [reduced, paused, glide, rock]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: glide.value }, { rotate: `${rock.value}deg` }],
  }));

  return (
    <Animated.View style={[{ width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        {/* Fluttering ribbon tail */}
        <Path d="M100 156 Q86 172 104 182 Q122 190 96 196" stroke={COLORS.text} strokeWidth={3} fill="none" strokeLinecap="round" />
        <Polygon points="84,170 100,174 88,184" fill="#5AC8FA" stroke={COLORS.text} strokeWidth={2.2} strokeLinejoin="round" />
        <Polygon points="116,174 100,178 112,188" fill="#FF8A65" stroke={COLORS.text} strokeWidth={2.2} strokeLinejoin="round" />
        {/* Tiny mini sparkles */}
        <Path d="M36 48 L40 58 L50 62 L40 66 L36 76 L32 66 L22 62 L32 58 Z" fill="#66D4C2" stroke={COLORS.text} strokeWidth={1.8} />
        <Circle cx={162} cy={46} r={7} fill="#B6A4FF" stroke={COLORS.text} strokeWidth={2} />
        {/* Rounded diamond kite body */}
        <Path
          d="M100 22 Q108 22 158 84 Q166 96 156 110 L108 158 Q100 166 92 158 L44 110 Q34 96 42 84 Q92 22 100 22 Z"
          fill="#FFD659"
          stroke={COLORS.text}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        {/* Subtle kite cross-stitch */}
        <Line x1={100} y1={28} x2={100} y2={154} stroke={COLORS.text} strokeWidth={1.6} opacity={0.18} strokeDasharray="5 5" />
        <Line x1={48} y1={96} x2={152} y2={96} stroke={COLORS.text} strokeWidth={1.6} opacity={0.18} strokeDasharray="5 5" />
        {/* Cheerful winking face */}
        <Circle cx={82} cy={88} r={5} fill={COLORS.text} />
        <Path d="M110 88 Q118 80 126 88" stroke={COLORS.text} strokeWidth={3.2} fill="none" strokeLinecap="round" />
        <Path d="M88 106 Q100 118 112 106" stroke={COLORS.text} strokeWidth={3} fill="none" strokeLinecap="round" />
        <Ellipse cx={70} cy={102} rx={7} ry={4.5} fill="#FF9E8A" opacity={0.75} />
        <Ellipse cx={130} cy={102} rx={7} ry={4.5} fill="#FF9E8A" opacity={0.75} />
      </Svg>
    </Animated.View>
  );
}

// 4. MOCHI — Calm Lilac Stacked Twin-Pebble with cute round glasses
export function MochiMascot({ size = 140, paused = false }: { size?: number; paused?: boolean }) {
  const reduced = useReducedMotion();
  const breath = useSharedValue(1);
  const nod = useSharedValue(0);

  useEffect(() => {
    if (reduced || paused) {
      breath.value = 1;
      nod.value = 0;
      return;
    }
    breath.value = withRepeat(
      withSequence(withTiming(1.04, { duration: 2200, easing: SINE }), withTiming(0.985, { duration: 2200, easing: SINE })),
      -1,
      true
    );
    nod.value = withRepeat(
      withSequence(withTiming(-4, { duration: 2200, easing: SINE }), withTiming(2, { duration: 2200, easing: SINE })),
      -1,
      true
    );
  }, [reduced, paused, breath, nod]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: nod.value }, { scale: breath.value }],
  }));

  return (
    <Animated.View style={[{ width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        {/* Bottom cozy pebble */}
        <Ellipse cx={100} cy={146} rx={58} ry={34} fill="#D8CEFF" stroke={COLORS.text} strokeWidth={3.5} />
        {/* Tiny mint bowtie/collar */}
        <Polygon points="82,118 100,126 82,134" fill="#A7E6BE" stroke={COLORS.text} strokeWidth={2.2} strokeLinejoin="round" />
        <Polygon points="118,118 100,126 118,134" fill="#A7E6BE" stroke={COLORS.text} strokeWidth={2.2} strokeLinejoin="round" />
        <Circle cx={100} cy={126} r={5} fill="#66D4C2" stroke={COLORS.text} strokeWidth={2} />
        {/* Top soft pebble head */}
        <Ellipse cx={100} cy={82} rx={52} ry={44} fill="#B6A4FF" stroke={COLORS.text} strokeWidth={3.6} />
        {/* Cute tiny bear-like pebble ears */}
        <Circle cx={62} cy={46} r={14} fill="#B6A4FF" stroke={COLORS.text} strokeWidth={3.2} />
        <Circle cx={138} cy={46} r={14} fill="#B6A4FF" stroke={COLORS.text} strokeWidth={3.2} />
        {/* Round hand-drawn glasses */}
        <Circle cx={80} cy={80} r={14} fill="rgba(255,255,255,0.45)" stroke={COLORS.text} strokeWidth={3} />
        <Circle cx={120} cy={80} r={14} fill="rgba(255,255,255,0.45)" stroke={COLORS.text} strokeWidth={3} />
        <Line x1={94} y1={80} x2={106} y2={80} stroke={COLORS.text} strokeWidth={3} />
        {/* Calm eyes behind glasses + smile */}
        <Circle cx={80} cy={80} r={4} fill={COLORS.text} />
        <Circle cx={120} cy={80} r={4} fill={COLORS.text} />
        <Path d="M92 100 Q100 107 108 100" stroke={COLORS.text} strokeWidth={2.8} fill="none" strokeLinecap="round" />
        <Ellipse cx={64} cy={96} rx={6} ry={4} fill="#F7A4E0" opacity={0.75} />
        <Ellipse cx={136} cy={96} rx={6} ry={4} fill="#F7A4E0" opacity={0.75} />
        {/* Soft resting hands on belly */}
        <Ellipse cx={62} cy={146} rx={12} ry={8} fill="#B6A4FF" stroke={COLORS.text} strokeWidth={2.6} />
        <Ellipse cx={138} cy={146} rx={12} ry={8} fill="#B6A4FF" stroke={COLORS.text} strokeWidth={2.6} />
      </Svg>
    </Animated.View>
  );
}

export function StarburstBadge({ label, size = 86, bg = '#FFD659' }: { label: string; size?: number; bg?: string }) {
  const reduced = useReducedMotion();
  const rot = useSharedValue(-4);

  useEffect(() => {
    if (reduced) {
      rot.value = 0;
      return;
    }
    rot.value = withRepeat(
      withSequence(withTiming(4, { duration: 1600, easing: SINE }), withTiming(-4, { duration: 1600, easing: SINE })),
      -1,
      true
    );
  }, [reduced, rot]);

  const animStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rot.value}deg` }] }));
  return (
    <Animated.View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, animStyle]}>
      <Svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute' }}>
        <Polygon
          points="50,4 61,22 82,16 78,38 96,50 78,62 82,84 61,78 50,96 39,78 18,84 22,62 4,50 22,38 18,16 39,22"
          fill={bg}
          stroke={COLORS.text}
          strokeWidth={2.8}
          strokeLinejoin="round"
        />
      </Svg>
      <Text style={{ fontFamily: FONTS.sansBold, fontSize: Math.max(11, size * 0.145), color: COLORS.text }}>{label}</Text>
    </Animated.View>
  );
}

export function HabitCharacter({ kind, size = 76, paused = false }: { kind: CharacterKind; size?: number; paused?: boolean }) {
  if (kind === 'pip') return <PipMascot size={size} paused={paused} />;
  if (kind === 'nori') return <NoriMascot size={size} paused={paused} />;
  if (kind === 'mochi') return <MochiMascot size={size} paused={paused} />;
  return <LoomiMascot size={size} paused={paused} />;
}
