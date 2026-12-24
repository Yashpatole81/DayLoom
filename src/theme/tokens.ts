// Dayloom Design System Tokens — v2 playful, colorful, character-driven + hand-drawn journal core
import { Platform } from 'react-native';
import { Easing } from 'react-native-reanimated';

export const COLORS = {
  // Core surfaces (warm off-white paper keeping DayLoom's journal soul)
  bg: '#F7F6F0',
  bgSoft: '#FBFBF7',
  surface: '#FFFFFF',
  surfaceAlt: '#EFEFE7',
  border: '#1E1E19',
  borderSoft: '#D8D6CB',
  borderMid: '#9B968A',
  text: '#171714',
  textSec: '#5F5E55',
  textMuted: '#8D8B80',
  white: '#FFFFFF',

  // v2 signature playful palette (cobalt, lime, pastel pink, lavender)
  cobalt: '#1D3FA6',
  cobaltDeep: '#163185',
  cobaltSoft: '#E2E9FC',

  lime: '#D9F473',
  limeSoft: '#ECFBC0',
  limeDeep: '#BFE449',
  limeInk: '#2F3F08',

  magenta: '#E64BB8',
  pinkBright: '#F7A4E0',
  pinkBrightSoft: '#FDE1F5',
  pinkBrightInk: '#681952',

  lavenderBright: '#9AB0F9',
  lavenderBrightSoft: '#E1E7FD',
  lavenderBrightInk: '#1F3173',

  mint: '#A7E6BE',
  mintSoft: '#DFF8E7',
  mintInk: '#1A5430',

  // Existing semantic tokens (kept harmonious with v2)
  peach: '#F4B678',
  peachSoft: '#FCEBD5',
  peachInk: '#6D3E0D',

  sage: '#A8D88E',
  sageSoft: '#ECFBC0',
  sageInk: '#2F3F08',

  blue: '#9AB0F9',
  blueSoft: '#E2E9FC',
  blueInk: '#1F3173',

  pink: '#F7A4E0',
  pinkSoft: '#FDE1F5',
  pinkInk: '#681952',

  lavender: '#9AB0F9',
  lavenderSoft: '#E1E7FD',
  lavenderInk: '#1F3173',

  yellow: '#F8DF7B',
  yellowSoft: '#FEF6CC',
  yellowInk: '#634D06',

  scrim: 'rgba(23, 23, 20, 0.48)',
} as const;

export const FONTS = {
  hand: 'Caveat_700Bold',
  sketch: 'PatrickHand_400Regular',
  sans: 'DMSans_400Regular',
  sansMedium: 'DMSans_500Medium',
  sansSemi: 'DMSans_500Medium',
  sansBold: 'DMSans_700Bold',
  mono: 'RobotoMono_400Regular',
  monoBold: 'RobotoMono_700Bold',
} as const;

// Shared motion tokens following animate-expo / Emil Kowalski standards
export const MOTION = {
  easeOut: Easing.bezier(0.23, 1, 0.32, 1),
  easeInOut: Easing.bezier(0.77, 0, 0.175, 1),
  easeSheet: Easing.bezier(0.32, 0.72, 0, 1),
  pressDuration: 120,
  toggleDuration: 180,
  enterDuration: 240,
  pressScale: 0.96,
  springSettle: { duration: 360, dampingRatio: 1 },
  springSnap: { duration: 320, dampingRatio: 0.8 },
  springSheet: { duration: 300, dampingRatio: 0.84 },
} as const;

export const sketchShadow = (dx = 2, dy = 3, alpha = 0.14) =>
  Platform.select({
    web: {
      boxShadow: `${dx}px ${dy}px 0px rgba(23, 23, 20, ${alpha})`,
    },
    default: {
      shadowColor: COLORS.border,
      shadowOffset: { width: dx, height: dy },
      shadowOpacity: alpha,
      shadowRadius: 0,
      elevation: Math.max(1, dy),
    },
  });

export const DESKTOP_BREAKPOINT = 1024;
