import React from 'react';
import { Redirect } from 'expo-router';

export default function LegacyTasksRedirect() {
  return <Redirect href="/(tabs)/plan" />;
}
