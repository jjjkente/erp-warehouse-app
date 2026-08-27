import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../lib/theme';
import * as api from '../../lib/api';

export default function QuarantineScreen() {
  const { token } = useAuth();
  const [code, setCode] = useState('');
  const [unit, setUnit] = useState(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  async function handleScan() {
    const value = code.trim();
    setCode('');
    if (!value) return;
    setMessage(null);
    try {
      const data = await api.getUnitByCode(token, value);
      setUnit(data.unit);
    } catch (e) {
      setUnit(null);
      setMessage({ ok: false, text: e.message });
    }
  }

  async function handleQuarantine() {
    if (!unit) return;
    setBusy(true);
    try {
      await api.quarantineUnit(token, unit.id, reason || 'Quarantined from Warehouse app');
      setMessage({ ok: true, text: `Quarantined — ${unit.item_name} (${unit.serial_number || 'no serial'})` });
      setUnit(null);
      setReason('');
    } catch (e) {
      setMessage({ ok: false, text: e.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.hint}>Scan a tag to flag it for service — it's pulled from availability immediately.</Text>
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

      {unit ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{unit.item_name}</Text>
          <Text style={styles.cardSub}>{unit.serial_number || 'No serial'}</Text>
          <Text style={styles.label}>Reason (optional)</Text>
          <TextInput
            style={styles.reasonInput}
            value={reason}
            onChangeText={setReason}
            placeholder="e.g. Cracked casing, needs test & tag"
            placeholderTextColor={colors.muted}
            multiline
          />
          <Pressable style={styles.button} onPress={handleQuarantine} disabled={busy}>
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Quarantine</Text>}
          </Pressable>
        </View>
      ) : null}

      {message ? <Text style={{ color: message.ok ? colors.success : colors.danger, fontSize: 14, marginTop: 14 }}>{message.text}</Text> : null}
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
  card: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12,
    padding: 16, marginTop: 16,
  },
  cardTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  cardSub: { color: colors.muted, fontSize: 13, marginTop: 2, marginBottom: 12 },
  label: { color: colors.muted, fontSize: 12, fontWeight: '700', marginBottom: 6 },
  reasonInput: {
    backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, borderRadius: 8,
    color: colors.text, fontSize: 14, padding: 10, minHeight: 60, textAlignVertical: 'top',
  },
  button: { backgroundColor: colors.danger, borderRadius: 10, padding: 12, alignItems: 'center', marginTop: 12 },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
