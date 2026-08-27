import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../lib/theme';

const MENU = [
  { href: '/hires', label: 'Projects', sub: 'Check equipment out / in for a hire' },
  { href: '/scan-in', label: 'Global Check-In', sub: 'Scan anything back in from wherever it was' },
  { href: '/equipment-check', label: 'Equipment Check', sub: 'Scan or search — price, status, history' },
  { href: '/quarantine', label: 'Quarantine', sub: 'Scan an item to flag it for service' },
  { href: '/parts-check', label: 'Install Parts Check', sub: 'Search parts — price and stock on hand' },
  { href: '/parts-stocktake', label: 'Parts Stocktake', sub: 'Count install stock with the scanner' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: 16, paddingBottom: 16 + insets.bottom }}>
      <Text style={styles.greeting}>Hi {user?.name?.split(' ')[0] || 'there'}</Text>
      {MENU.map(item => (
        <Pressable key={item.href} style={styles.card} onPress={() => router.push(item.href)}>
          <Text style={styles.cardTitle}>{item.label}</Text>
          <Text style={styles.cardSub}>{item.sub}</Text>
        </Pressable>
      ))}
      <Pressable style={styles.signOut} onPress={signOut}>
        <Text style={styles.signOutText}>Sign Out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  greeting: { color: colors.text, fontSize: 20, fontWeight: '700', marginBottom: 16 },
  card: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12,
    padding: 16, marginBottom: 10,
  },
  cardTitle: { color: colors.text, fontSize: 16, fontWeight: '700', marginBottom: 3 },
  cardSub: { color: colors.muted, fontSize: 13 },
  signOut: { marginTop: 20, alignItems: 'center', padding: 12 },
  signOutText: { color: colors.danger, fontSize: 14, fontWeight: '600' },
});
