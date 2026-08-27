import { useRef, useState } from 'react';
import { View, Text, TextInput, StyleSheet, FlatList } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../lib/theme';
import * as api from '../../lib/api';

export default function PartsCheckScreen() {
  const { token } = useAuth();
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const searchTimer = useRef(null);

  function onChange(value) {
    setQ(value);
    clearTimeout(searchTimer.current);
    if (value.trim().length < 2) { setResults([]); return; }
    searchTimer.current = setTimeout(async () => {
      try {
        const items = await api.searchParts(token, value.trim());
        setResults(items);
      } catch (e) {
        setResults([]);
      }
    }, 250);
  }

  return (
    <View style={styles.screen}>
      <View style={{ padding: 16, paddingBottom: 0 }}>
        <Text style={styles.hint}>Search by name, SKU, or scan a barcode.</Text>
        <TextInput
          style={styles.input}
          value={q}
          onChangeText={onChange}
          autoFocus
          placeholder="Search or scan a barcode..."
          placeholderTextColor={colors.muted}
        />
      </View>
      <FlatList
        style={{ padding: 16 }}
        data={results}
        keyExtractor={i => i.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardSub}>{item.sku || 'No SKU'} · {item.category || 'Uncategorised'}</Text>
            <View style={styles.row}>
              <Text style={styles.price}>${item.sell_price.toFixed(2)}</Text>
              <Text style={styles.stock}>{item.stock_qty} {item.unit} on hand</Text>
            </View>
          </View>
        )}
        ListEmptyComponent={q.trim().length >= 2 ? <Text style={styles.empty}>No matches.</Text> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  hint: { color: colors.muted, fontSize: 13, marginBottom: 12 },
  input: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10,
    color: colors.text, fontSize: 16, padding: 13,
  },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, marginBottom: 8 },
  cardTitle: { color: colors.text, fontSize: 14, fontWeight: '700' },
  cardSub: { color: colors.muted, fontSize: 12, marginTop: 2, marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  price: { color: colors.accent, fontSize: 15, fontWeight: '800' },
  stock: { color: colors.muted, fontSize: 12 },
  empty: { color: colors.muted, fontSize: 13, marginTop: 8 },
});
