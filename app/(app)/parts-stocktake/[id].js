import { useCallback, useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, FlatList, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useFocusEffect } from 'expo-router';
import { useAuth } from '../../../context/AuthContext';
import { colors } from '../../../lib/theme';
import * as api from '../../../lib/api';

export default function StocktakeSessionScreen() {
  const { id } = useLocalSearchParams();
  const { token } = useAuth();
  const [session, setSession] = useState(null);
  const [counts, setCounts] = useState([]);
  const [mode, setMode] = useState('increment'); // 'increment' | 'quantity'
  const [barcode, setBarcode] = useState('');
  const [pendingBarcode, setPendingBarcode] = useState(null);
  const [needsQtyFor, setNeedsQtyFor] = useState(null); // {barcode, item}
  const [qty, setQty] = useState('');
  const [unknownSearch, setUnknownSearch] = useState('');
  const [unknownResults, setUnknownResults] = useState([]);
  const [linkingItem, setLinkingItem] = useState(null); // item picked while unknown + quantity mode — needs a qty before linking
  const [linkQty, setLinkQty] = useState('');
  const [feedback, setFeedback] = useState(null);
  const searchTimer = useRef(null);

  const load = useCallback(() => {
    api.getPartsStocktakeSession(token, id).then(data => { setSession(data.session); setCounts(data.counts); });
  }, [token, id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  function upsertCount(item, newCount, countId) {
    setCounts(prev => {
      const idx = prev.findIndex(c => c.catalog_item_id === item.id);
      const row = { catalog_item_id: item.id, item_name: item.name, sku: item.sku, counted_qty: newCount, system_qty: item.system_qty, id: countId, applied: 0 };
      if (idx === -1) return [...prev, row];
      const copy = [...prev];
      copy[idx] = { ...copy[idx], ...row };
      return copy;
    });
  }

  async function handleScan() {
    const value = barcode.trim();
    setBarcode('');
    if (!value) return;
    setFeedback(null);
    try {
      const data = await api.scanPartsStocktake(token, id, value, mode);
      handleResult(data, value);
    } catch (e) {
      setFeedback({ ok: false, text: e.message });
    }
  }

  function handleResult(data, code) {
    if (!data.found) {
      setPendingBarcode(code);
      setNeedsQtyFor(null);
      return;
    }
    setPendingBarcode(null);
    if (data.needsQty) {
      setNeedsQtyFor({ barcode: code, item: data.item });
      return;
    }
    setFeedback({ ok: true, text: `${data.item.name} — now counted: ${data.newCount}` });
    upsertCount(data.item, data.newCount, data.countId);
  }

  async function submitQty() {
    const parsed = parseFloat(qty);
    if (isNaN(parsed) || !needsQtyFor) return;
    try {
      const data = await api.scanPartsStocktake(token, id, needsQtyFor.barcode, 'quantity', parsed);
      setFeedback({ ok: true, text: `${data.item.name} — now counted: ${data.newCount}` });
      upsertCount(data.item, data.newCount, data.countId);
      setNeedsQtyFor(null);
      setQty('');
    } catch (e) {
      setFeedback({ ok: false, text: e.message });
    }
  }

  function onUnknownSearchChange(value) {
    setUnknownSearch(value);
    clearTimeout(searchTimer.current);
    if (value.trim().length < 2) { setUnknownResults([]); return; }
    searchTimer.current = setTimeout(async () => {
      try { setUnknownResults(await api.searchParts(token, value.trim())); } catch (e) { setUnknownResults([]); }
    }, 250);
  }

  async function linkAndCount(item) {
    if (!pendingBarcode) return;
    if (mode === 'quantity') {
      // Android has no native prompt dialog — ask inline instead of Alert.prompt (iOS-only).
      setLinkingItem(item);
      return;
    }
    try {
      const data = await api.linkBarcodePartsStocktake(token, id, item.id, pendingBarcode, 'increment');
      setFeedback({ ok: true, text: `Linked and counted ${data.item.name} — now counted: ${data.newCount}` });
      upsertCount(data.item, data.newCount, data.countId);
      setPendingBarcode(null);
      setUnknownSearch('');
      setUnknownResults([]);
    } catch (e) {
      setFeedback({ ok: false, text: e.message });
    }
  }

  async function submitLinkQty() {
    const parsed = parseFloat(linkQty);
    if (isNaN(parsed) || !linkingItem || !pendingBarcode) return;
    try {
      const data = await api.linkBarcodePartsStocktake(token, id, linkingItem.id, pendingBarcode, 'quantity', parsed);
      setFeedback({ ok: true, text: `Linked and counted ${data.item.name} — now counted: ${data.newCount}` });
      upsertCount(data.item, data.newCount, data.countId);
      setPendingBarcode(null);
      setUnknownSearch('');
      setUnknownResults([]);
      setLinkingItem(null);
      setLinkQty('');
    } catch (e) {
      setFeedback({ ok: false, text: e.message });
    }
  }

  async function handleApply(countId) {
    await api.applyPartsStocktakeCount(token, countId);
    setCounts(prev => prev.map(c => c.id === countId ? { ...c, applied: 1 } : c));
  }

  function confirmComplete() {
    Alert.alert('Complete Session', 'Finish this stocktake session? You can still apply adjustments afterwards.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Complete', onPress: async () => { await api.completePartsStocktakeSession(token, id, ''); load(); } },
    ]);
  }

  if (!session) return <View style={styles.screen}><ActivityIndicator color={colors.accent} style={{ marginTop: 30 }} /></View>;

  return (
    <View style={styles.screen}>
      <FlatList
        contentContainerStyle={{ padding: 16 }}
        data={counts}
        keyExtractor={c => c.catalog_item_id}
        ListHeaderComponent={() => (
          <View>
            {!session.completed_at ? (
              <>
                <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
                  <Pressable style={[styles.modeBtn, mode === 'increment' && styles.modeBtnActive]} onPress={() => setMode('increment')}>
                    <Text style={[styles.modeBtnText, mode === 'increment' && styles.modeBtnTextActive]}>Scan to Count</Text>
                  </Pressable>
                  <Pressable style={[styles.modeBtn, mode === 'quantity' && styles.modeBtnActive]} onPress={() => setMode('quantity')}>
                    <Text style={[styles.modeBtnText, mode === 'quantity' && styles.modeBtnTextActive]}>Scan then Qty</Text>
                  </Pressable>
                </View>

                <TextInput
                  style={styles.input}
                  value={barcode}
                  onChangeText={setBarcode}
                  onSubmitEditing={handleScan}
                  showSoftInputOnFocus={false}
                  autoFocus
                  blurOnSubmit={false}
                  placeholder="Scan a barcode..."
                  placeholderTextColor={colors.muted}
                />

                {needsQtyFor ? (
                  <View style={styles.qtyBox}>
                    <Text style={styles.qtyLabel}>{needsQtyFor.item.name} — counted qty:</Text>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <TextInput style={[styles.input, { flex: 1 }]} value={qty} onChangeText={setQty} keyboardType="numeric" placeholder="0" placeholderTextColor={colors.muted} autoFocus />
                      <Pressable style={styles.smallBtn} onPress={submitQty}><Text style={styles.smallBtnText}>Set</Text></Pressable>
                    </View>
                  </View>
                ) : null}

                {pendingBarcode && !linkingItem ? (
                  <View style={styles.qtyBox}>
                    <Text style={styles.qtyLabel}>Barcode "{pendingBarcode}" isn't linked yet — search for the item:</Text>
                    <TextInput style={styles.input} value={unknownSearch} onChangeText={onUnknownSearchChange} placeholder="Search by name or SKU..." placeholderTextColor={colors.muted} autoFocus />
                    {unknownResults.map(item => (
                      <Pressable key={item.id} style={styles.resultRow} onPress={() => linkAndCount(item)}>
                        <Text style={styles.resultText}>{item.name} {item.sku ? `— ${item.sku}` : ''}</Text>
                      </Pressable>
                    ))}
                  </View>
                ) : null}

                {linkingItem ? (
                  <View style={styles.qtyBox}>
                    <Text style={styles.qtyLabel}>{linkingItem.name} — counted qty:</Text>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <TextInput style={[styles.input, { flex: 1 }]} value={linkQty} onChangeText={setLinkQty} keyboardType="numeric" placeholder="0" placeholderTextColor={colors.muted} autoFocus />
                      <Pressable style={styles.smallBtn} onPress={submitLinkQty}><Text style={styles.smallBtnText}>Set</Text></Pressable>
                    </View>
                  </View>
                ) : null}

                {feedback ? <Text style={{ color: feedback.ok ? colors.success : colors.danger, fontSize: 13, marginTop: 10 }}>{feedback.text}</Text> : null}

                <Pressable style={styles.completeBtn} onPress={confirmComplete}>
                  <Text style={styles.completeBtnText}>Complete Session</Text>
                </Pressable>
              </>
            ) : (
              <Text style={styles.hint}>This session is completed.</Text>
            )}
            <Text style={styles.sectionLabel}>Counts</Text>
          </View>
        )}
        renderItem={({ item }) => {
          const variance = item.counted_qty - item.system_qty;
          return (
            <View style={styles.countRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.countName}>{item.item_name}</Text>
                <Text style={styles.countSub}>Counted {item.counted_qty} · System {item.system_qty} · {variance === 0 ? 'Matches' : (variance > 0 ? '+' : '') + variance}</Text>
              </View>
              {item.applied ? <Text style={styles.appliedText}>Applied</Text> : variance !== 0 ? (
                <Pressable style={styles.smallBtn} onPress={() => handleApply(item.id)}><Text style={styles.smallBtnText}>Apply</Text></Pressable>
              ) : null}
            </View>
          );
        }}
        ListEmptyComponent={<Text style={styles.empty}>Nothing counted yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  hint: { color: colors.muted, fontSize: 13, marginBottom: 10 },
  modeBtn: { flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: 10, alignItems: 'center' },
  modeBtnActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  modeBtnText: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  modeBtnTextActive: { color: '#fff' },
  input: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10,
    color: colors.text, fontSize: 16, padding: 13,
  },
  qtyBox: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, marginTop: 10 },
  qtyLabel: { color: colors.muted, fontSize: 12, marginBottom: 8 },
  smallBtn: { backgroundColor: colors.accent, borderRadius: 8, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  smallBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  resultRow: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  resultText: { color: colors.text, fontSize: 13 },
  sectionLabel: { color: colors.muted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', marginTop: 16, marginBottom: 6 },
  countRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  countName: { color: colors.text, fontSize: 14, fontWeight: '600' },
  countSub: { color: colors.muted, fontSize: 12, marginTop: 2 },
  appliedText: { color: colors.muted, fontSize: 12 },
  empty: { color: colors.muted, fontSize: 13 },
  completeBtn: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, alignItems: 'center', marginTop: 16 },
  completeBtnText: { color: colors.text, fontSize: 14, fontWeight: '700' },
});
