import { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../lib/theme';
import * as api from '../../lib/api';

export default function EquipmentCheckScreen() {
  const { token } = useAuth();
  const [code, setCode] = useState('');
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleScan() {
    const value = code.trim();
    setCode('');
    if (!value) return;
    setLoading(true);
    setError(null);
    setDetail(null);
    try {
      const { unit } = await api.getUnitByCode(token, value);
      const full = await api.getUnitDetail(token, unit.id);
      setDetail(full);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.hint}>Scan an item to see its rate, bond, and history.</Text>
      <TextInput
        style={styles.input}
        value={code}
        onChangeText={setCode}
        onSubmitEditing={handleScan}
        showSoftInputOnFocus={false}
        autoFocus
        blurOnSubmit={false}
        placeholder="Scan a tag..."
        placeholderTextColor={colors.muted}
      />

      {loading ? <ActivityIndicator color={colors.accent} style={{ marginTop: 20 }} /> : null}
      {error ? <Text style={{ color: colors.danger, marginTop: 14 }}>{error}</Text> : null}

      {detail ? (
        <View style={{ marginTop: 16 }}>
          <Text style={styles.title}>{detail.unit.item_name}</Text>
          <Text style={styles.sub}>{detail.unit.serial_number || 'No serial'} · {detail.unit.status}</Text>

          <View style={styles.row}>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>${detail.daily_rate.toFixed(2)}</Text>
              <Text style={styles.statLabel}>Daily Rate</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>${detail.bond_amount.toFixed(2)}</Text>
              <Text style={styles.statLabel}>Bond</Text>
            </View>
          </View>

          {detail.openCheckout ? (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Currently Out</Text>
              <Text style={styles.cardSub}>{detail.openCheckout.reference || detail.openCheckout.purpose}</Text>
            </View>
          ) : null}

          <Text style={styles.sectionLabel}>Recent Checkouts</Text>
          {detail.checkouts.length === 0 ? <Text style={styles.empty}>None yet.</Text> : detail.checkouts.slice(0, 5).map(c => (
            <View key={c.id} style={styles.listRow}>
              <Text style={styles.listTitle}>{c.reference || c.purpose}</Text>
              <Text style={styles.listSub}>{c.checked_out_at}{c.checked_in_at ? ` → ${c.checked_in_at}` : ' (still out)'}</Text>
            </View>
          ))}

          <Text style={styles.sectionLabel}>Faults</Text>
          {detail.faults.length === 0 ? <Text style={styles.empty}>None.</Text> : detail.faults.map(f => (
            <View key={f.id} style={styles.listRow}>
              <Text style={styles.listTitle}>{f.description}</Text>
              <Text style={styles.listSub}>{f.status} · {f.reported_at}</Text>
            </View>
          ))}

          <Text style={styles.sectionLabel}>Test &amp; Tag</Text>
          {detail.testTags.length === 0 ? <Text style={styles.empty}>No history.</Text> : detail.testTags.map(t => (
            <View key={t.id} style={styles.listRow}>
              <Text style={styles.listTitle}>{t.result} — tested {t.tested_at}</Text>
              <Text style={styles.listSub}>Next due {t.next_due_date || 'not set'}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  hint: { color: colors.muted, fontSize: 13, marginBottom: 12 },
  input: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10,
    color: colors.text, fontSize: 17, padding: 14,
  },
  title: { color: colors.text, fontSize: 18, fontWeight: '700' },
  sub: { color: colors.muted, fontSize: 13, marginTop: 2, marginBottom: 14 },
  row: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  statBox: {
    flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10,
    padding: 14, alignItems: 'center',
  },
  statNum: { color: colors.text, fontSize: 20, fontWeight: '800' },
  statLabel: { color: colors.muted, fontSize: 11, marginTop: 4, textTransform: 'uppercase' },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, marginBottom: 14 },
  cardTitle: { color: colors.warning, fontSize: 13, fontWeight: '700' },
  cardSub: { color: colors.muted, fontSize: 12, marginTop: 2 },
  sectionLabel: { color: colors.muted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', marginTop: 10, marginBottom: 6 },
  listRow: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  listTitle: { color: colors.text, fontSize: 13, fontWeight: '600' },
  listSub: { color: colors.muted, fontSize: 12, marginTop: 2 },
  empty: { color: colors.muted, fontSize: 13 },
});
