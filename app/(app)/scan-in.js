import { useRef, useState } from 'react';
import { View, Text, TextInput, StyleSheet, FlatList } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../lib/theme';
import * as api from '../../lib/api';

export default function ScanInScreen() {
  const { token } = useAuth();
  const [code, setCode] = useState('');
  const [log, setLog] = useState([]);
  const inputRef = useRef(null);

  async function handleSubmit() {
    const value = code.trim();
    setCode('');
    if (!value) return;
    try {
      const data = await api.globalScanIn(token, value);
      const entry = data.container
        ? { ok: true, title: `Container "${data.name}" — ${data.checkedIn} checked in` }
        : { ok: true, title: `Checked in — ${data.unit.item_name} (${data.unit.serial_number || 'no serial'})` };
      setLog(prev => [entry, ...prev]);
    } catch (e) {
      setLog(prev => [{ ok: false, title: e.message }, ...prev]);
    }
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.hint}>Scan a tag — checks it in from wherever it's currently out.</Text>
      <TextInput
        ref={inputRef}
        style={styles.input}
        value={code}
        onChangeText={setCode}
        onSubmitEditing={handleSubmit}
        showSoftInputOnFocus={false}
        autoFocus
        blurOnSubmit={false}
        placeholder="Scan a tag..."
        placeholderTextColor={colors.muted}
      />
      <FlatList
        style={{ marginTop: 16 }}
        data={log}
        keyExtractor={(_, i) => String(i)}
        renderItem={({ item }) => (
          <View style={styles.logRow}>
            <Text style={{ color: item.ok ? colors.success : colors.danger, fontSize: 14 }}>{item.title}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Nothing scanned yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: 16 },
  hint: { color: colors.muted, fontSize: 13, marginBottom: 12 },
  input: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10,
    color: colors.text, fontSize: 17, padding: 14,
  },
  logRow: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  empty: { color: colors.muted, fontSize: 13, marginTop: 8 },
});
