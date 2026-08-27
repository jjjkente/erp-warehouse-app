import { useCallback, useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, FlatList, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useFocusEffect } from 'expo-router';
import { useAuth } from '../../../context/AuthContext';
import { colors } from '../../../lib/theme';
import * as api from '../../../lib/api';

function pillColor(status) {
  return status === 'on_location' ? colors.warning : status === 'returned' ? colors.success : colors.muted;
}

export default function HireDetailScreen() {
  const { id } = useLocalSearchParams();
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [code, setCode] = useState('');
  const [log, setLog] = useState([]);

  const load = useCallback(() => {
    api.getHireDetail(token, id).then(setData).catch(() => setData({ error: true }));
  }, [token, id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function handleScan() {
    const value = code.trim();
    setCode('');
    if (!value) return;
    try {
      const result = await api.scanForHire(token, id, value);
      if (result.error) {
        setLog(prev => [{ ok: false, title: result.error }, ...prev]);
      } else if (result.container) {
        setLog(prev => [{ ok: true, title: `Container "${result.name}" — ${result.out} out, ${result.in} in` }, ...prev]);
      } else {
        setLog(prev => [{ ok: true, title: `${result.action === 'out' ? 'Checked out' : 'Checked in'} — ${result.unit.item_name}` }, ...prev]);
      }
      load();
    } catch (e) {
      setLog(prev => [{ ok: false, title: e.message }, ...prev]);
    }
  }

  function confirmBulk(action) {
    Alert.alert(
      action === 'out' ? 'Check Out All' : 'Check In All',
      `${action === 'out' ? 'Check out' : 'Check in'} every allocated unit on this hire?`,
      [{ text: 'Cancel', style: 'cancel' }, {
        text: 'Confirm',
        onPress: async () => {
          const result = action === 'out' ? await api.checkOutAllForHire(token, id) : await api.checkInAllForHire(token, id);
          Alert.alert('Done', `${action === 'out' ? 'Checked out' : 'Checked in'} ${action === 'out' ? result.checkedOut : result.checkedIn} of ${result.total}.`);
          load();
        },
      }]
    );
  }

  if (!data) return <View style={styles.screen}><ActivityIndicator color={colors.accent} style={{ marginTop: 30 }} /></View>;
  if (data.error) return <View style={styles.screen}><Text style={styles.empty}>Couldn't load this project.</Text></View>;

  const allUnits = data.items.flatMap(item => item.units.map(u => ({ ...u, item_description: item.description })));

  return (
    <View style={styles.screen}>
      <View style={{ padding: 16, paddingBottom: 0 }}>
        <Text style={styles.title}>{data.hire.customer_name}</Text>
        <Text style={styles.sub}>{data.hire.hire_start_date} – {data.hire.hire_end_date} · {data.hire.status}</Text>

        <TextInput
          style={styles.input}
          value={code}
          onChangeText={setCode}
          onSubmitEditing={handleScan}
          showSoftInputOnFocus={false}
          autoFocus
          blurOnSubmit={false}
          placeholder="Scan a tag — checks out if in, checks in if out"
          placeholderTextColor={colors.muted}
        />

        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, marginBottom: 10 }}>
          <Pressable style={[styles.smallBtn, { flex: 1 }]} onPress={() => confirmBulk('out')}>
            <Text style={styles.smallBtnText}>Check Out All</Text>
          </Pressable>
          <Pressable style={[styles.smallBtn, { flex: 1 }]} onPress={() => confirmBulk('in')}>
            <Text style={styles.smallBtnText}>Check In All</Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        style={{ paddingHorizontal: 16 }}
        data={allUnits}
        keyExtractor={u => u.id}
        renderItem={({ item }) => (
          <View style={styles.unitRow}>
            <Text style={styles.unitTitle}>{item.serial_number || 'Unit'} <Text style={{ fontSize: 11, fontWeight: '700', color: pillColor(item.warehouse_status) }}>{item.warehouse_status?.replace('_', ' ')}</Text></Text>
            <Text style={styles.unitSub}>{item.item_description}</Text>
          </View>
        )}
        ListHeaderComponent={log.length ? (
          <View style={{ marginBottom: 10 }}>
            {log.slice(0, 5).map((l, i) => (
              <Text key={i} style={{ color: l.ok ? colors.success : colors.danger, fontSize: 13, marginBottom: 4 }}>{l.title}</Text>
            ))}
          </View>
        ) : null}
        ListEmptyComponent={<Text style={styles.empty}>No units allocated yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  title: { color: colors.text, fontSize: 18, fontWeight: '700' },
  sub: { color: colors.muted, fontSize: 13, marginTop: 2, marginBottom: 14 },
  input: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10,
    color: colors.text, fontSize: 16, padding: 13,
  },
  smallBtn: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: 10, alignItems: 'center' },
  smallBtnText: { color: colors.text, fontSize: 13, fontWeight: '600' },
  unitRow: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  unitTitle: { color: colors.text, fontSize: 14, fontWeight: '600' },
  unitSub: { color: colors.muted, fontSize: 12, marginTop: 2 },
  empty: { color: colors.muted, fontSize: 13, padding: 16 },
});
