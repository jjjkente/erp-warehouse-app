import { useCallback, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useAuth } from '../../../context/AuthContext';
import { colors } from '../../../lib/theme';
import * as api from '../../../lib/api';

export default function HiresListScreen() {
  const { token } = useAuth();
  const router = useRouter();
  const [hires, setHires] = useState(null);

  useFocusEffect(useCallback(() => {
    let active = true;
    api.getHires(token).then(list => { if (active) setHires(list); }).catch(() => { if (active) setHires([]); });
    return () => { active = false; };
  }, [token]));

  if (hires === null) {
    return <View style={styles.screen}><ActivityIndicator color={colors.accent} style={{ marginTop: 30 }} /></View>;
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={hires}
        keyExtractor={h => h.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => router.push(`/hires/${item.id}`)}>
            <Text style={styles.cardTitle}>{item.hire_number} — {item.customer_name}</Text>
            <Text style={styles.cardSub}>{item.site_name || 'No site'} · {item.status}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No active projects right now.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  card: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12,
    padding: 14, marginBottom: 10,
  },
  cardTitle: { color: colors.text, fontSize: 15, fontWeight: '700', marginBottom: 3 },
  cardSub: { color: colors.muted, fontSize: 13 },
  empty: { color: colors.muted, fontSize: 13, padding: 16 },
});
