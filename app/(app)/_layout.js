import { Redirect, Stack } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { useAuth } from '../../context/AuthContext';

export default function AppLayout() {
  const { user, isLoading } = useAuth();

  // Expo Router treats every file under app/ as a reachable route regardless
  // of which <Stack.Screen> children the root layout conditionally renders —
  // that conditional only configures options for routes that already exist,
  // it doesn't block navigation into them. The actual gate has to live here,
  // at the (app) group's own layout, same as Expo Router's documented auth
  // pattern — otherwise a fresh install with no user can still land directly
  // on any (app)/* screen (this is what caused login to appear skipped).
  //
  // isLoading must be checked first: user starts out null while the saved
  // token is still being verified, and redirecting on that transient null
  // would flash a logged-in device to the login screen on every cold start.
  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#16181c' }}>
        <ActivityIndicator size="large" color="#ef6136" />
      </View>
    );
  }
  if (!user) return <Redirect href="/login" />;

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
