import React from 'react';
import { Redirect } from 'expo-router';

export default function LegacyPlannerRedirect() {
  return <Redirect href="/(tabs)/plan" />;
}
