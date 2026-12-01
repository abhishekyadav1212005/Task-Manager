import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { palette } from '@/constants/colors';
import { useTaskStore } from '@/store/task-store';

export default function RootLayout() {
  const hydrateUserName = useTaskStore((state) => state.hydrateUserName);
  const hydrateTasks = useTaskStore((state) => state.hydrateTasks);

  useEffect(() => {
    void hydrateUserName();
    void hydrateTasks();
  }, [hydrateUserName, hydrateTasks]);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: palette.background },
          headerShown: false,
        }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="task/new" options={{ animation: 'slide_from_bottom', presentation: 'modal' }} />
        <Stack.Screen name="task/[id]" />
      </Stack>
    </SafeAreaProvider>
  );
}
