import React, { useState } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { FirebaseError } from 'firebase/app';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../../libs/firebase';
import { Field } from './RegistrationScreen';

const WRONG = 'Incorrect username/email or password.';

function loginErrorMessage(e: unknown) {
  if (e instanceof FirebaseError) {
    switch (e.code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
      case 'auth/invalid-email':
        return WRONG;
      case 'auth/too-many-requests': return 'Too many attempts. Please wait a few minutes.';
      case 'auth/network-request-failed': return 'No internet connection. Please try again.';
    }
  }
  return 'Something went wrong. Please try again.';
}

export default function LoginScreen({ onGoToRegister }: { onGoToRegister: () => void }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    const id = identifier.trim();
    if (!id || !password) return setError('Please fill in both fields.');

    setError('');
    setLoading(true);
    try {
      let email = id;
      if (!id.includes('@')) {
        const snap = await getDoc(doc(db, 'usernames', id.toLowerCase()));
        if (!snap.exists()) {
          setError(WRONG); // same message as a wrong password, so usernames can't be guessed
          return;
        }
        email = snap.data().email;
      }
      await signInWithEmailAndPassword(auth, email, password);
      // onAuthStateChanged in _layout switches to the tabs
    } catch (e) {
      console.log('Login error:', e);
      setError(loginErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Ionicons name="log-in" size={64} color="#2563eb" style={{ alignSelf: 'center' }} />
          <Text style={styles.title}>Welcome Back</Text>

          <Field label="Username or Email" value={identifier} onChangeText={setIdentifier}
            autoCapitalize="none" autoCorrect={false} placeholder="john_doe or you@example.com" />
          <Field label="Password" value={password} onChangeText={setPassword}
            secureTextEntry={!showPassword} autoCapitalize="none" placeholder="Your password" />

          <Pressable style={styles.showRow} onPress={() => setShowPassword((s) => !s)}>
            <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={26} color="#2563eb" />
            <Text style={styles.showText}>{showPassword ? 'Hide' : 'Show'} password</Text>
          </Pressable>

          {!!error && <Text style={styles.error}>{error}</Text>}

          <Pressable
            style={({ pressed }) => [styles.btn, (pressed || loading) && styles.btnPressed]}
            onPress={handleLogin}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel="Log in"
          >
            {loading ? <ActivityIndicator color="#fff" size="large" /> : <Text style={styles.btnText}>Log In</Text>}
          </Pressable>

          <Pressable style={styles.link} onPress={onGoToRegister} accessibilityRole="button">
            <Text style={styles.linkText}>New here? <Text style={styles.linkBold}>Create an account</Text></Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#eff6ff' },
  container: { padding: 24, paddingBottom: 40 },
  title: { fontSize: 34, fontWeight: 'bold', color: '#1e3a8a', textAlign: 'center', marginVertical: 16 },
  showRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  showText: { fontSize: 18, color: '#2563eb', marginLeft: 8, fontWeight: '600' },
  error: { fontSize: 18, color: '#b91c1c', textAlign: 'center', marginBottom: 12 },
  btn: { backgroundColor: '#2563eb', borderRadius: 16, paddingVertical: 18, alignItems: 'center', marginTop: 8 },
  btnPressed: { backgroundColor: '#1d4ed8' },
  btnText: { fontSize: 24, fontWeight: 'bold', color: '#ffffff' },
  link: { marginTop: 20, alignItems: 'center', paddingVertical: 8 },
  linkText: { fontSize: 18, color: '#334155' },
  linkBold: { color: '#2563eb', fontWeight: 'bold' },
});