// Editable hand-drawn SVG icons & mascots matching open-pencil/dayloom.fig
import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { COLORS } from '@/theme/tokens';

export type SketchIconName =
  | 'home' | 'tasks' | 'habits' | 'planner' | 'insights' | 'bell' | 'plus' | 'check'
  | 'arrowLeft' | 'arrowRight' | 'chevronLeft' | 'chevronRight' | 'search' | 'filter'
  | 'more' | 'dumbbell' | 'book' | 'droplet' | 'code' | 'sun' | 'laptop' | 'utensils'
  | 'star' | 'flame' | 'trophy' | 'clock' | 'x' | 'sparkle' | 'heart' | 'music' | 'leaf';

interface IconProps {
  name: SketchIconName;
  size?: number;
  color?: string;
  fill?: string;
  strokeWidth?: number;
}

export function SketchIcon({
  name,
  size = 20,
  color = COLORS.border,
  fill = 'none',
  strokeWidth = 1.9,
}: IconProps) {
  const s = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {name === 'home' && (<><Path d="M3 10.5 L12 3 L21 10.5 V20 C21 20.6 20.5 21 19.9 21 H4.1 C3.5 21 3 20.6 3 20 Z" fill={fill} {...s} /><Path d="M9.5 21 V14 H14.5 V21" {...s} /></>)}
      {name === 'tasks' && (<><Rect x={4} y={3.5} width={16} height={17} rx={3} fill={fill} {...s} /><Path d="M8 12.2 L10.8 15 L16.2 9.2" {...s} /></>)}
      {name === 'habits' && (<><Path d="M4.5 12 C4.5 7.9 7.9 4.5 12 4.5 C15.2 4.5 17.9 6.5 19 9.3" {...s} /><Path d="M16.2 8.8 L19.2 9.6 L19.6 6.4" {...s} /><Path d="M19.5 12 C19.5 16.1 16.1 19.5 12 19.5 C8.8 19.5 6.1 17.5 5 14.7" {...s} /><Path d="M7.8 15.2 L4.8 14.4 L4.4 17.6" {...s} /></>)}
      {name === 'planner' && (<><Rect x={3.5} y={5} width={17} height={16} rx={3} fill={fill} {...s} /><Path d="M3.5 10 H20.5 M8 3 V6.5 M16 3 V6.5" {...s} /><Path d="M7.5 14 H9.5 M11.5 14 H16.5 M7.5 17.5 H13.5" {...s} /></>)}
      {name === 'insights' && (<><Path d="M3.5 20 H20.5" {...s} /><Path d="M6.5 20 V13 M11.5 20 V6.5 M16.5 20 V10.5" stroke={color} strokeWidth={strokeWidth + 0.6} strokeLinecap="round" /></>)}
      {name === 'bell' && (<><Path d="M6 16 V10.5 C6 7.2 8.7 4.5 12 4.5 C15.3 4.5 18 7.2 18 10.5 V16 L20 18 H4 Z" fill={fill} {...s} /><Path d="M10 18.5 C10 19.8 10.9 20.8 12 20.8 C13.1 20.8 14 19.8 14 18.5" {...s} /></>)}
      {name === 'plus' && <Path d="M12 5 V19 M5 12 H19" {...s} strokeWidth={strokeWidth + 0.4} />}
      {name === 'check' && <Path d="M5 12.5 L9.8 17 L19 7" {...s} strokeWidth={strokeWidth + 0.6} />}
      {name === 'arrowLeft' && <Path d="M19 12 H5 M11 6 L5 12 L11 18" {...s} />}
      {name === 'arrowRight' && <Path d="M5 12 H19 M13 6 L19 12 L13 18" {...s} />}
      {name === 'chevronLeft' && <Path d="M15 5 L8 12 L15 19" {...s} />}
      {name === 'chevronRight' && <Path d="M9 5 L16 12 L9 19" {...s} />}
      {name === 'search' && (<><Circle cx={11} cy={11} r={6.5} {...s} /><Path d="M16 16 L20 20" {...s} /></>)}
      {name === 'filter' && <Path d="M4 6 H20 M7 12 H17 M10 18 H14" {...s} />}
      {name === 'more' && (<><Circle cx={12} cy={6} r={1.6} fill={color} /><Circle cx={12} cy={12} r={1.6} fill={color} /><Circle cx={12} cy={18} r={1.6} fill={color} /></>)}
      {name === 'dumbbell' && <Path d="M5 12 H19 M7.5 8.5 V15.5 M16.5 8.5 V15.5 M4.5 10 V14 M19.5 10 V14" {...s} />}
      {name === 'book' && (<><Path d="M12 6.5 C10 5 7 4.8 4 5.5 V18.5 C7 17.8 10 18 12 19.5 C14 18 17 17.8 20 18.5 V5.5 C17 4.8 14 5 12 6.5 Z" fill={fill} {...s} /><Path d="M12 6.5 V19.5" {...s} /></>)}
      {name === 'droplet' && <Path d="M12 3.5 C12 3.5 6 10.6 6 14.5 C6 17.9 8.7 20.5 12 20.5 C15.3 20.5 18 17.9 18 14.5 C18 10.6 12 3.5 12 3.5 Z" fill={fill === 'none' ? COLORS.blueSoft : fill} {...s} />}
      {name === 'code' && <Path d="M8.5 8 L4 12 L8.5 16 M15.5 8 L20 12 L15.5 16 M13.5 6.5 L10.5 17.5" {...s} />}
      {name === 'sun' && (<><Circle cx={12} cy={12} r={4} fill={fill === 'none' ? COLORS.yellow : fill} {...s} /><Path d="M12 3 V5.2 M12 18.8 V21 M3 12 H5.2 M18.8 12 H21 M5.6 5.6 L7.2 7.2 M16.8 16.8 L18.4 18.4 M18.4 5.6 L16.8 7.2 M7.2 16.8 L5.6 18.4" {...s} /></>)}
      {name === 'laptop' && (<><Rect x={5} y={4.5} width={14} height={10.5} rx={1.5} fill={fill === 'none' ? COLORS.blueSoft : fill} {...s} /><Path d="M2.5 18 H21.5 L19.8 15 H4.2 Z" fill={COLORS.surface} {...s} /></>)}
      {name === 'utensils' && (<><Path d="M7 4 V10 C7 11.4 8 12.2 9 12.2 V20 M9 4 V9 M11 4 V10 C11 11.4 10 12.2 9 12.2" {...s} /><Path d="M16 4 C14.5 4 13.8 6.5 13.8 9.2 C13.8 11 14.8 12.2 16 12.2 V20 M16 4 V12.2" {...s} /></>)}
      {name === 'star' && <Path d="M12 3.2 L14.7 8.8 L20.8 9.6 L16.3 13.9 L17.4 20 L12 17 L6.6 20 L7.7 13.9 L3.2 9.6 L9.3 8.8 Z" fill={fill === 'none' ? COLORS.yellow : fill} {...s} />}
      {name === 'flame' && (<><Path d="M12.5 2.5 C13.2 6.8 18 8.4 18 13.5 C18 17.5 15.3 20.5 12 20.5 C8.5 20.5 6 17.8 6 14.2 C6 11.4 7.8 9.2 9 8.2 C9 10.5 10.2 11.2 10.8 11.2 C10.4 7.8 11.5 4.8 12.5 2.5 Z" fill={fill === 'none' ? COLORS.peach : fill} {...s} /><Path d="M12 13.5 C13.4 14.8 14 16 14 17.2 C14 18.6 13.1 19.5 12 19.5 C10.9 19.5 10 18.6 10 17.2 C10 16 10.8 14.8 12 13.5 Z" fill={COLORS.yellow} stroke={color} strokeWidth={1.1} /></>)}
      {name === 'trophy' && (<><Path d="M7 4 H17 V10.5 C17 13.3 14.8 15.5 12 15.5 C9.2 15.5 7 13.3 7 10.5 Z" fill={fill === 'none' ? COLORS.yellow : fill} {...s} /><Path d="M7 6 H4.2 C4.2 9 5.5 10.5 7 10.5 M17 6 H19.8 C19.8 9 18.5 10.5 17 10.5 M12 15.5 V19 M8.5 19.5 H15.5" {...s} /></>)}
      {name === 'clock' && (<><Circle cx={12} cy={12} r={8.5} {...s} /><Path d="M12 7.5 V12 L15 14" {...s} /></>)}
      {name === 'x' && <Path d="M6 6 L18 18 M18 6 L6 18" {...s} />}
      {name === 'sparkle' && <Path d="M12 2 L14.2 9.2 L21.5 11.5 L14.2 13.8 L12 21 L9.8 13.8 L2.5 11.5 L9.8 9.2 Z" fill={fill === 'none' ? COLORS.peach : fill} stroke={COLORS.peachInk} strokeWidth={1.2} strokeLinejoin="round" />}
      {name === 'heart' && <Path d="M12 19.5 C12 19.5 4.5 14.5 4.5 9 C4.5 6.4 6.5 4.5 8.8 4.5 C10.4 4.5 11.4 5.4 12 6.5 C12.6 5.4 13.6 4.5 15.2 4.5 C17.5 4.5 19.5 6.4 19.5 9 C19.5 14.5 12 19.5 12 19.5 Z" fill={fill === 'none' ? COLORS.pink : fill} {...s} />}
      {name === 'music' && (<><Path d="M9 17.5 V6 L19 4 V15.5 M9 10 L19 8" {...s} /><Circle cx={7} cy={17.2} r={2.3} {...s} /><Circle cx={17} cy={15.2} r={2.3} {...s} /></>)}
      {name === 'leaf' && (<><Path d="M5 19 C5 11 10 5 19.5 4.5 C19.5 14 14 19 5 19 Z" fill={fill === 'none' ? COLORS.sageSoft : fill} {...s} /><Path d="M5.5 18.5 L14 10" {...s} /></>)}
    </Svg>
  );
}

export function BrandRays({ size = 20 }: { size?: number }) {
  return (
    <Svg width={size} height={size + 4} viewBox="0 0 22 26" fill="none">
      <Path d="M6 4 L17 9" stroke={COLORS.border} strokeWidth={2.4} strokeLinecap="round" />
      <Path d="M3 13 L15 14" stroke={COLORS.border} strokeWidth={2.4} strokeLinecap="round" />
      <Path d="M8 22 L17 18" stroke={COLORS.border} strokeWidth={2.4} strokeLinecap="round" />
    </Svg>
  );
}

export function CoffeeBuddy({ size = 80 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 82 86" fill="none">
      <Circle cx={41} cy={41} r={34} fill={COLORS.peachSoft} opacity={0.65} />
      <Path d="M16 32 C12 22 20 12 31 14 C35 6 48 6 54 14 C65 13 71 24 66 34 C71 42 64 52 55 50 L27 50 C17 51 11 41 16 32 Z" fill={COLORS.text} stroke={COLORS.border} strokeWidth={1.6} />
      <Path d="M22 68 C22 57 31 53 41 53 C51 53 60 57 60 68 V78 H22 Z" fill={COLORS.pink} stroke={COLORS.border} strokeWidth={1.9} strokeLinejoin="round" />
      <Path d="M24 34 C24 22 33 17 42 17 C51 17 60 22 60 34 C60 46 52 54 42 54 C32 54 24 46 24 34 Z" fill="#FBE5CE" stroke={COLORS.border} strokeWidth={1.9} />
      <Path d="M23 30 C28 21 38 19 46 23 C51 20 58 22 61 29 C57 25 51 26 47 28 C41 25 32 25 23 30 Z" fill={COLORS.text} />
      <Ellipse cx={36} cy={37} rx={2.1} ry={2.6} fill={COLORS.text} />
      <Ellipse cx={49} cy={37} rx={2.1} ry={2.6} fill={COLORS.text} />
      <Ellipse cx={32} cy={43} rx={3} ry={1.8} fill={COLORS.pink} opacity={0.8} />
      <Ellipse cx={53} cy={43} rx={3} ry={1.8} fill={COLORS.pink} opacity={0.8} />
      <Path d="M38 43 C40 46 45 46 47 43" stroke={COLORS.border} strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M30 56 H48 V70 C48 73 45 75 39 75 C33 75 30 73 30 70 Z" fill={COLORS.surface} stroke={COLORS.border} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M48 60 C53 60 54 64 53 67 C52 69 48 69 48 69" stroke={COLORS.border} strokeWidth={1.7} strokeLinecap="round" />
      <Path d="M35 52 C34 49 36 47 35 45 M41 51 C40 48 42 46 41 44" stroke={COLORS.peachInk} strokeWidth={1.4} strokeLinecap="round" opacity={0.8} />
      <Path d="M68 12 L70 16 L74 18 L70 20 L68 24 L66 20 L62 18 L66 16 Z" fill={COLORS.yellow} stroke={COLORS.border} strokeWidth={1.1} />
    </Svg>
  );
}

export function SproutDoodle({ size = 34 }: { size?: number }) {
  return (
    <Svg width={size} height={size * 1.1} viewBox="0 0 34 38" fill="none">
      <Path d="M17 34 V17" stroke={COLORS.border} strokeWidth={2} strokeLinecap="round" />
      <Path d="M17 22 C11 22 5 18 5 11 C12 11 16 15 17 22 Z" fill={COLORS.sage} stroke={COLORS.border} strokeWidth={1.7} strokeLinejoin="round" />
      <Path d="M17 17 C23 17 29 13 29 6 C22 6 18 10 17 17 Z" fill="#B9CEA9" stroke={COLORS.border} strokeWidth={1.7} strokeLinejoin="round" />
      <Path d="M10 34 C14 32 20 32 24 34" stroke={COLORS.border} strokeWidth={1.7} strokeLinecap="round" />
    </Svg>
  );
}

export function ProductivityLineChart({
  width = 320,
  height = 112,
  values = [0, 0, 0, 0, 0, 0, 0],
}: {
  width?: number;
  height?: number;
  values?: readonly number[];
}) {
  const padX = 18;
  const span = width - padX * 2;
  const safeValues = values.length === 7 ? values : [0, 0, 0, 0, 0, 0, 0];
  const baseY = height - 26;
  const topY = 14;
  const pts = safeValues.map((v, i) => ({
    x: padX + (span * i) / 6,
    y: baseY - Math.max(0, Math.min(1, v)) * (baseY - topY),
  }));
  const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');
  const areaD = `${lineD} L${pts[6].x} ${baseY} L${pts[0].x} ${baseY} Z`;

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height}>
        <Path d={`M10 22 H${width - 10}`} stroke={COLORS.borderSoft} strokeWidth={1.1} strokeDasharray="4 4" />
        <Path d={`M10 ${baseY / 2 + 10} H${width - 10}`} stroke={COLORS.borderSoft} strokeWidth={1.1} strokeDasharray="4 4" />
        <Path d={`M10 ${baseY} H${width - 10}`} stroke={COLORS.border} strokeWidth={1.8} strokeLinecap="round" />
        <Path d={areaD} fill={COLORS.sageSoft} opacity={0.65} />
        <Path d={lineD} fill="none" stroke={COLORS.border} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p, i) => (
          <Circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={i === 6 ? 5 : 4.2}
            fill={i === 3 ? COLORS.peach : i === 6 ? COLORS.sage : COLORS.surface}
            stroke={COLORS.border}
            strokeWidth={2}
          />
        ))}
      </Svg>
    </View>
  );
}
