import { useRef, useState } from 'react';
import { View, TextInput, Pressable, Text, StyleSheet } from 'react-native';
import { colors } from './theme';

// The hardware scanner injects keystrokes fine either way, but the soft
// keyboard being open seems to interfere with reliable delivery on the TC27
// (confirmed on-device: scans landed cleanly with the keyboard hidden, not
// when it was showing). Defaulting to scan mode (keyboard hidden) keeps the
// common case reliable, with an explicit toggle for the rarer manual-entry case.
export default function ScanInput({ value, onChangeText, onSubmitEditing, placeholder, autoFocus, style }) {
  const [manual, setManual] = useState(false);
  const inputRef = useRef(null);
  const autoSubmitTimer = useRef(null);

  function toggleManual() {
    const next = !manual;
    setManual(next);
    // Changing showSoftInputOnFocus alone doesn't re-trigger the keyboard on
    // an already-focused input — blur then refocus so the new mode applies.
    inputRef.current?.blur();
    setTimeout(() => inputRef.current?.focus(), 50);
  }

  function handleChange(text) {
    onChangeText(text);
    // Some DataWedge profiles don't send an Enter/Return after a scan (seen
    // on-device: "Action key character: None"), so onSubmitEditing alone
    // never fires and a scan just sits in the field. In scan mode, treat a
    // short pause after the text stops changing as "the scan is done" and
    // submit automatically — a real scan arrives as one fast burst, unlike
    // manual typing. Only in scan mode: Type mode relies on the keyboard's
    // own Enter/Done key, same as normal manual entry.
    clearTimeout(autoSubmitTimer.current);
    if (!manual && onSubmitEditing && text.trim()) {
      autoSubmitTimer.current = setTimeout(onSubmitEditing, 200);
    }
  }

  return (
    <View>
      <View style={styles.row}>
        <TextInput
          ref={inputRef}
          style={[styles.input, style]}
          value={value}
          onChangeText={handleChange}
          onSubmitEditing={onSubmitEditing}
          showSoftInputOnFocus={manual}
          autoFocus={autoFocus}
          blurOnSubmit={false}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
        />
        {value ? (
          // In scan mode the keyboard is hidden on purpose, so there's no
          // backspace key available to clear a stale result — needs its own button.
          <Pressable style={styles.clear} onPress={() => { clearTimeout(autoSubmitTimer.current); onChangeText(''); inputRef.current?.focus(); }}>
            <Text style={styles.clearText}>✕</Text>
          </Pressable>
        ) : null}
        <Pressable style={styles.toggle} onPress={toggleManual}>
          <Text style={styles.toggleText}>{manual ? 'Scan' : 'Type'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, alignItems: 'stretch' },
  input: {
    flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10,
    color: colors.text, fontSize: 16, padding: 13,
  },
  clear: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10, width: 44, alignItems: 'center', justifyContent: 'center' },
  clearText: { color: colors.muted, fontSize: 16, fontWeight: '700' },
  toggle: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  toggleText: { color: colors.muted, fontSize: 12, fontWeight: '700' },
});
