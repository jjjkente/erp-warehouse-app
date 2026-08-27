import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    setError(null);
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
    } catch (e) {
      setError(e.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.card}>
        <Text style={styles.title}>JJJK Warehouse</Text>
        <Text style={styles.subtitle}>Sign in with your ERP staff login</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          placeholder="you@jjjk.com.au"
          placeholderTextColor="#5b5f66"
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="••••••••"
          placeholderTextColor="#5b5f66"
        />

        <Pressable style={styles.button} onPress={handleSubmit} disabled={submitting || !email || !password}>
          {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign In</Text>}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#16181c', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 360 },
  title: { color: '#e5e7eb', fontSize: 26, fontWeight: '800', textAlign: 'center', marginBottom: 6 },
  subtitle: { color: '#9aa0a8', fontSize: 14, textAlign: 'center', marginBottom: 24 },
  error: { color: '#f87171', fontSize: 13, textAlign: 'center', marginBottom: 14 },
  label: { color: '#9aa0a8', fontSize: 12, fontWeight: '700', marginBottom: 6, marginTop: 14 },
  input: {
    backgroundColor: '#1e2126', borderWidth: 1, borderColor: '#2c3036', borderRadius: 10,
    color: '#e5e7eb', fontSize: 16, padding: 12,
  },
  button: {
    backgroundColor: '#ef6136', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 24,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
