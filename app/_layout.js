import { Stack } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { AuthProvider, useAuth } from '../context/AuthContext';

function RootNavigator() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#16181c' }}>
        <ActivityIndicator size="large" color="#ef6136" />
      </View>
    );
  }

  return (
    // key forces a full unmount/remount of the whole navigator on sign-out or
    // sign-in — reported bug: after Sign Out, Sign In did nothing until the
    // app was force-stopped and reopened. That's consistent with a stale
    // screen/window surviving the (app) <-> login swap since both are just
    // conditionally-rendered children of the same <Stack>, not a real
    // navigation transition. Remounting on key change guarantees the old
    // screen is actually torn down instead of merely hidden.
    <Stack key={user ? 'app' : 'login'} screenOptions={{ headerShown: false }}>
      {user ? (
        <Stack.Screen name="(app)" />
      ) : (
        <Stack.Screen name="login/index" />
      )}
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}
