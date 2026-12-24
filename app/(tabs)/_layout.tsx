import React from 'react';
import { View, useWindowDimensions } from 'react-native';
import { Redirect, Slot } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, DESKTOP_BREAKPOINT } from '@/theme/tokens';
import { MobileTabBar, WebSidebar } from '@/components/navigation/AdaptiveShell';
import { useDayloomStore } from '@/store/useDayloomStore';

export default function TabsLayout() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= DESKTOP_BREAKPOINT;
  const hasOnboarded = useDayloomStore((s) => s.profile.hasOnboarded);

  if (!hasOnboarded) {
    return <Redirect href="/onboarding" />;
  }

  if (isDesktop) {
    return (
      <View style={{ flex: 1, flexDirection: 'row', backgroundColor: COLORS.bg }}>
        <WebSidebar />
        <View style={{ flex: 1 }}>
          <Slot />
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <View style={{ flex: 1 }}>
        <Slot />
      </View>
      <MobileTabBar />
    </SafeAreaView>
  );
}
