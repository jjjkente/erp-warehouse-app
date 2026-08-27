import { Stack } from 'expo-router';

export default function AppLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#1e2126' },
        headerTintColor: '#e5e7eb',
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: '#16181c' },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'JJJK Warehouse' }} />
      <Stack.Screen name="scan-in" options={{ title: 'Global Check-In' }} />
      <Stack.Screen name="quarantine" options={{ title: 'Quarantine' }} />
      <Stack.Screen name="equipment-check" options={{ title: 'Equipment Check' }} />
      <Stack.Screen name="parts-check" options={{ title: 'Install Parts Check' }} />
      <Stack.Screen name="hires/index" options={{ title: 'Projects' }} />
      <Stack.Screen name="hires/[id]" options={{ title: 'Project' }} />
      <Stack.Screen name="parts-stocktake/index" options={{ title: 'Parts Stocktake' }} />
      <Stack.Screen name="parts-stocktake/[id]" options={{ title: 'Stocktake Session' }} />
    </Stack>
  );
}
