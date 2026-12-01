import React, { useState } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, TextInputProps, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { FirebaseError } from 'firebase/app';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { auth, db } from '../../../libs/firebase';

type Role = 'patient' | 'caregiver';

const USERNAME_RE = /^[a-z0-9_]{3,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function errorMessage(e: unknown) {
  if (e instanceof FirebaseError) {
    switch (e.code) {
      case 'auth/email-already-in-use': return 'This email is already registered.';
      case 'auth/invalid-email': return 'Please enter a valid email.';
      case 'auth/weak-password': return 'Password must be at least 6 characters.';
      case 'auth/network-request-failed': return 'No internet connection. Please try again.';
    }
  }
  return 'Something went wrong. Please try again.';
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} placeholderTextColor="#94a3b8" {...props} />
    </View>
  );
}

export default function RegisterScreen({
  onRegistered,
  onGoToLogin,
}: { onRegistered: () => void; onGoToLogin: () => void }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState('');
  const [role, setRole] = useState<Role | null>(null);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    const name = username.trim().toLowerCase();
    const mail = email.trim();
    const ageNum = Number(age);

    if (!USERNAME_RE.test(name)) return setError('Username: 3–20 letters, numbers or _');
    if (!EMAIL_RE.test(mail)) return setError('Please enter a valid email.');
    if (!Number.isInteger(ageNum) || ageNum < 1 || ageNum > 120) return setError('Please enter a valid age.');
    if (!role) return setError('Please choose Patient or Caregiver.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    if (password !== confirm) return setError('Passwords do not match.');

    setError('');
    setLoading(true);
    try {
      const taken = await getDoc(doc(db, 'usernames', name));
      if (taken.exists()) {
        setError('This username is taken.');
        return;
      }

      const { user } = await createUserWithEmailAndPassword(auth, mail, password);
      await updateProfile(user, { displayName: name });

      const batch = writeBatch(db);
      batch.set(doc(db, 'users', user.uid), {
        username: name,
        email: mail,
        age: ageNum,
        role,
        createdAt: serverTimestamp(),
      });
      batch.set(doc(db, 'usernames', name), { uid: user.uid, email: mail });

      try {
        await batch.commit();
      } catch (e) {
        await user.delete(); // don't leave an account without a profile
        throw e;
      }

      onRegistered();
    } catch (e) {
      console.log('Register error:', e);
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Ionicons name="person-add" size={64} color="#2563eb" style={{ alignSelf: 'center' }} />
          <Text style={styles.title}>Create Account</Text>

          <Field label="Username" value={username} onChangeText={setUsername}
            autoCapitalize="none" autoCorrect={false} placeholder="e.g. john_doe" />
          <Field label="Email" value={email} onChangeText={setEmail}
            autoCapitalize="none" keyboardType="email-address" autoComplete="email" placeholder="you@example.com" />
          <Field label="Age" value={age} onChangeText={(t) => setAge(t.replace(/[^0-9]/g, ''))}
            keyboardType="number-pad" maxLength={3} placeholder="e.g. 72" />

          <Text style={styles.label}>I am a</Text>
          <View style={styles.roleRow}>
            {(['patient', 'caregiver'] as Role[]).map((r) => {
              const active = role === r;
              return (
                <Pressable
                  key={r}
                  onPress={() => setRole(r)}
                  style={[styles.roleBtn, active && styles.roleBtnActive]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                >
                  <Ionicons name={r === 'patient' ? 'person' : 'medkit'} size={28} color={active ? '#ffffff' : '#2563eb'} />
                  <Text style={[styles.roleText, active && styles.roleTextActive]}>
                    {r === 'patient' ? 'Patient' : 'Caregiver'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Field label="Password" value={password} onChangeText={setPassword}
            secureTextEntry={!showPassword} autoCapitalize="none" placeholder="At least 6 characters" />
          <Field label="Confirm Password" value={confirm} onChangeText={setConfirm}
            secureTextEntry={!showPassword} autoCapitalize="none" placeholder="Type it again" />

          <Pressable style={styles.showRow} onPress={() => setShowPassword((s) => !s)}>
            <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={26} color="#2563eb" />
            <Text style={styles.showText}>{showPassword ? 'Hide' : 'Show'} password</Text>
          </Pressable>

          {!!error && <Text style={styles.error}>{error}</Text>}

          <Pressable
            style={({ pressed }) => [styles.btn, (pressed || loading) && styles.btnPressed]}
            onPress={handleRegister}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel="Register"
          >
            {loading ? <ActivityIndicator color="#fff" size="large" /> : <Text style={styles.btnText}>Register</Text>}
          </Pressable>

          <Pressable style={styles.link} onPress={onGoToLogin} accessibilityRole="button">
            <Text style={styles.linkText}>
              Already have an account? <Text style={styles.linkBold}>Log in</Text>
            </Text>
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
  field: { marginBottom: 16 },
  label: { fontSize: 20, fontWeight: '600', color: '#1e3a8a', marginBottom: 6 },
  input: {
    fontSize: 20, backgroundColor: '#ffffff', borderWidth: 2, borderColor: '#bfdbfe',
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, color: '#1e293b',
  },
  roleRow: { flexDirection: 'row', marginBottom: 16 },
  roleBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 14, marginHorizontal: 4, borderRadius: 14,
    borderWidth: 2, borderColor: '#2563eb', backgroundColor: '#ffffff',
  },
  roleBtnActive: { backgroundColor: '#2563eb' },
  roleText: { fontSize: 20, fontWeight: 'bold', color: '#2563eb', marginLeft: 8 },
  roleTextActive: { color: '#ffffff' },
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