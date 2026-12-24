---
version: alpha
name: DayLoom
description: A personal productivity application combining task management, habit tracking, and daily planning with a hand-drawn, playful aesthetic.
colors:
  background:
    primary: "#FFFCF6"
    secondary: "#F7F2E8"
    tertiary: "#EDE8DF"
    inverse: "#252525"
  foreground:
    primary: "#252525"
    secondary: "#89857E"
    tertiary: "#A8A59D"
    inverse: "#FFFCF6"
    on-primary: "#252525"
    on-secondary: "#252525"
  accent:
    gold: "#F2D58A"
    gold-hover: "#E8C56D"
    gold-light: "#FDF6E3"
    sage: "#B8D1B0"
    sage-hover: "#A3C49B"
    sage-light: "#EBF4E8"
    coral: "#E8C3C3"
    coral-hover: "#DDB3B3"
    coral-light: "#F8EBEB"
  border:
    primary: "#E0DBD1"
    secondary: "#D0CBC1"
    focus: "#F2D58A"
    error: "#E8C3C3"
  surface:
    card: "#FFFFFF"
    modal: "#FFFCF6"
    tooltip: "#252525"
    toast: "#252525"
typography:
  display:
    fontFamily: Caveat
    fontSize: 36px
    lineHeight: 44px
    fontWeight: 700
    letterSpacing: -0.5px
  headline:
    fontFamily: DM Sans
    fontSize: 28px
    lineHeight: 36px
    fontWeight: 700
    letterSpacing: -0.5px
  title:
    fontFamily: DM Sans
    fontSize: 22px
    lineHeight: 30px
    fontWeight: 600
    letterSpacing: -0.25px
  body:
    fontFamily: DM Sans
    fontSize: 16px
    lineHeight: 24px
    fontWeight: 400
  body-strong:
    fontFamily: DM Sans
    fontSize: 16px
    lineHeight: 24px
    fontWeight: 600
  caption:
    fontFamily: DM Sans
    fontSize: 13px
    lineHeight: 18px
    fontWeight: 400
  caption-strong:
    fontFamily: DM Sans
    fontSize: 13px
    lineHeight: 18px
    fontWeight: 600
  mono:
    fontFamily: Roboto Mono
    fontSize: 13px
    lineHeight: 20px
    fontWeight: 400
  button:
    fontFamily: DM Sans
    fontSize: 15px
    lineHeight: 20px
    fontWeight: 600
    letterSpacing: 0.2px
rounded:
  none: 0
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
spacing:
  0: 0
  1: 4px
  2: 8px
  3: 12px
  4: 16px
  5: 20px
  6: 24px
  7: 28px
  8: 32px
  10: 40px
  12: 48px
  16: 64px
  20: 80px
shadow:
  none: "none"
  xs: "0 1px 2px rgba(37, 37, 37, 0.04)"
  sm: "0 2px 8px rgba(37, 37, 37, 0.06)"
  md: "0 8px 24px rgba(37, 37, 37, 0.08)"
  lg: "0 16px 48px rgba(37, 37, 37, 0.10)"
  xl: "0 24px 64px rgba(37, 37, 37, 0.12)"
  inner: "inset 0 2px 4px rgba(37, 37, 37, 0.04)"
stroke:
  hairline: "1px solid #E0DBD1"
  thin: "1.5px solid #E0DBD1"
  medium: "2px solid #E0DBD1"
  thick: "3px solid #E0DBD1"
  focus: "2px solid #F2D58A"
  focus-offset: "2px"
motion:
  instant: 0
  fast: 120ms
  normal: 200ms
  slow: 300ms
  slower: 400ms
  easing:
    standard: "cubic-bezier(0.4, 0, 0.2, 1)"
    emphasize: "cubic-bezier(0.4, 0, 0.6, 1)"
    decelerate: "cubic-bezier(0, 0, 0.2, 1)"
    spring: "cubic-bezier(0.34, 1.56, 0.64, 1)"
  spring-config:
    tension: 280
    friction: 20
breakpoints:
  mobile: 375px
  tablet: 768px
  desktop: 1024px
  wide: 1440px
components:
  button:
    variants:
      primary:
        background: "{colors.accent.gold}"
        foreground: "{colors.foreground.on-primary}"
        hover: "{colors.accent.gold-hover}"
        active: "{colors.accent.gold-hover}"
        disabled: "{colors.foreground.tertiary}"
      secondary:
        background: "{colors.background.tertiary}"
        foreground: "{colors.foreground.primary}"
        hover: "{colors.border.secondary}"
        active: "{colors.border.secondary}"
        disabled: "{colors.foreground.tertiary}"
      ghost:
        background: "transparent"
        foreground: "{colors.foreground.primary}"
        hover: "{colors.background.tertiary}"
        active: "{colors.background.tertiary}"
        disabled: "{colors.foreground.tertiary}"
      danger:
        background: "{colors.accent.coral}"
        foreground: "{colors.foreground.primary}"
        hover: "{colors.accent.coral-hover}"
        active: "{colors.accent.coral-hover}"
        disabled: "{colors.foreground.tertiary}"
    sizes:
      sm:
        padding: "{spacing.2} {spacing.3}"
        fontSize: "{typography.caption.fontSize}"
        height: 32px
      md:
        padding: "{spacing.3} {spacing.5}"
        fontSize: "{typography.button.fontSize}"
        height: 44px
      lg:
        padding: "{spacing.4} {spacing.6}"
        fontSize: "{typography.button.fontSize}"
        height: 52px
  input:
    background: "{colors.surface.card}"
    border: "{colors.border.primary}"
    border-focus: "{colors.border.focus}"
    border-error: "{colors.border.error}"
    placeholder: "{colors.foreground.tertiary}"
    padding: "{spacing.3} {spacing.4}"
    radius: "{rounded.md}"
    height: 44px
  card:
    background: "{colors.surface.card}"
    border: "{colors.border.primary}"
    radius: "{rounded.lg}"
    shadow: "{shadow.sm}"
    padding: "{spacing.5}"
  modal:
    background: "{colors.surface.modal}"
    overlay: "rgba(37, 37, 37, 0.4)"
    radius: "{rounded.xl}"
    shadow: "{shadow.lg}"
    padding: "{spacing.6}"
  badge:
    variants:
      gold:
        background: "{colors.accent.gold-light}"
        foreground: "#8B7D4A"
      sage:
        background: "{colors.accent.sage-light}"
        foreground: "#4A7C3D"
      coral:
        background: "{colors.accent.coral-light}"
        foreground: "#9C4A4A"
      neutral:
        background: "{colors.background.tertiary}"
        foreground: "{colors.foreground.secondary}"
    padding: "{spacing.1} {spacing.2}"
    radius: "{rounded.full}"
    fontSize: "{typography.caption.fontSize}"
    fontWeight: "{typography.caption-strong.fontWeight}"
  switch:
    track-on: "{colors.accent.sage}"
    track-off: "{colors.border.primary}"
    thumb: "{colors.surface.card}"
    size: 48px
    thumb-size: 24px
  progress:
    track: "{colors.background.tertiary}"
    indicator-primary: "{colors.accent.gold}"
    indicator-sage: "{colors.accent.sage}"
    indicator-coral: "{colors.accent.coral}"
    height: 8px
    radius: "{rounded.full}"
  tooltip:
    background: "{colors.surface.tooltip}"
    foreground: "{colors.foreground.inverse}"
    radius: "{rounded.md}"
    padding: "{spacing.2} {spacing.3}"
    fontSize: "{typography.caption.fontSize}"
    shadow: "{shadow.md}"
  toast:
    background: "{colors.surface.toast}"
    foreground: "{colors.foreground.inverse}"
    radius: "{rounded.lg}"
    padding: "{spacing.4} {spacing.5}"
    shadow: "{shadow.lg}"
    icon-success: "{colors.accent.sage}"
    icon-error: "{colors.accent.coral}"
    icon-warning: "{colors.accent.gold}"
    icon-info: "#89857E"