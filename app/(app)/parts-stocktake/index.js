import { useCallback, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useAuth } from '../../../context/AuthContext';
import { colors } from '../../../lib/theme';
import * as api from '../../../lib/api';

export default function StocktakeSessionsScreen() {
  const { token } = useAuth();
  const router = useRouter();
  const [sessions, setSessions] = useState(null);
  const [creating, setCreating] = useState(false);

  useFocusEffect(useCallback(() => {
    let active = true;
    api.getPartsStocktakeSessions(token).then(list => { if (active) setSessions(list); }).catch(() => { if (active) setSessions([]); });
    return () => { active = false; };
  }, [token]));

  async function handleNew() {
    setCreating(true);
    try {
      const { id } = await api.createPartsStocktakeSession(token);
      router.push(`/parts-stocktake/${id}`);
    } finally {
      setCreating(false);
    }
  }

  if (sessions === null) return <View style={styles.screen}><ActivityIndicator color={colors.accent} style={{ marginTop: 30 }} /></View>;

  return (
    <View style={styles.screen}>
      <Pressable style={styles.newBtn} onPress={handleNew} disabled={creating}>
        {creating ? <ActivityIndicator color="#fff" /> : <Text style={styles.newBtnText}>+ New Stocktake Session</Text>}
      </Pressable>
      <FlatList
        style={{ paddingHorizontal: 16 }}
        data={sessions}
        keyExtractor={s => s.id}
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => router.push(`/parts-stocktake/${item.id}`)}>
            <Text style={styles.cardTitle}>{item.started_at}</Text>
            <Text style={styles.cardSub}>{item.completed_at ? 'Completed' : 'In progress'} · started by {item.started_by || 'unknown'}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No sessions yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  newBtn: { backgroundColor: colors.accent, borderRadius: 10, padding: 14, alignItems: 'center', margin: 16 },
  newBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, marginBottom: 8 },
  cardTitle: { color: colors.text, fontSize: 14, fontWeight: '700' },
  cardSub: { color: colors.muted, fontSize: 12, marginTop: 2 },
  empty: { color: colors.muted, fontSize: 13, padding: 8 },
});
