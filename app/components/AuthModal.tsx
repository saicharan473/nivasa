import React, { useState } from 'react';
import { View, Text, Modal, Pressable, TextInput, StyleSheet, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

type Mode = 'signin' | 'signup';
type Method = 'email' | 'phone';

export function AuthModal() {
  const { showAuthModal, setShowAuthModal, signInEmail, signUpEmail, sendOtp, verifyOtp } = useApp();
  const [mode, setMode] = useState<Mode>('signin');
  const [method, setMethod] = useState<Method>('email');

  // email/password
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');

  // phone otp
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const reset = () => {
    setEmail(''); setPassword(''); setFullName(''); setPhone(''); setOtp('');
    setOtpSent(false); setError(null); setInfo(null); setLoading(false);
  };

  const close = () => { setShowAuthModal(false); setTimeout(reset, 250); };

  const submitEmail = async () => {
    setError(null); setInfo(null);
    if (!email.includes('@')) return setError('Enter a valid email');
    if (password.length < 6) return setError('Password must be at least 6 characters');
    if (mode === 'signup' && !fullName.trim()) return setError('Enter your full name');
    setLoading(true);
    const res = mode === 'signin'
      ? await signInEmail(email.trim(), password)
      : await signUpEmail(email.trim(), password, fullName.trim());
    setLoading(false);
    if (res.error) return setError(res.error);
    if (mode === 'signup') {
      setInfo('Account created! Check your email to verify (if required), or sign in.');
      setMode('signin');
    } else {
      close();
    }
  };

  const submitPhoneSend = async () => {
    setError(null); setInfo(null);
    const clean = phone.replace(/\s|-/g, '');
    if (!/^\+\d{10,15}$/.test(clean)) return setError('Use international format e.g. +91 9876543210');
    setLoading(true);
    const res = await sendOtp(clean);
    setLoading(false);
    if (res.error) return setError(res.error);
    setPhone(clean);
    setOtpSent(true);
    setInfo('OTP sent! Check your SMS.');
  };

  const submitPhoneVerify = async () => {
    setError(null);
    if (otp.length < 4) return setError('Enter the OTP');
    setLoading(true);
    const res = await verifyOtp(phone, otp.trim());
    setLoading(false);
    if (res.error) return setError(res.error);
    close();
  };

  return (
    <Modal visible={showAuthModal} animationType="slide" transparent onRequestClose={close}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={styles.bg} onPress={close}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.handle} />
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={styles.logoWrap}>
                <View style={styles.logo}><Ionicons name="home" size={26} color="#fff" /></View>
                <Text style={styles.brand}>RentSmart</Text>
              </View>
              <Text style={styles.title}>{mode === 'signin' ? 'Welcome back' : 'Create your account'}</Text>
              <Text style={styles.sub}>
                {mode === 'signin' ? 'Sign in to book visits, chat with owners and save properties' : 'Join 100,000+ renters finding their perfect home'}
              </Text>

              {/* Method tabs */}
              <View style={styles.methodTabs}>
                <Pressable style={[styles.methodTab, method === 'email' && styles.methodTabActive]} onPress={() => { setMethod('email'); setError(null); setInfo(null); }}>
                  <Ionicons name="mail" size={14} color={method === 'email' ? '#4F46E5' : '#6B7280'} />
                  <Text style={[styles.methodText, method === 'email' && styles.methodTextActive]}>Email</Text>
                </Pressable>
                <Pressable style={[styles.methodTab, method === 'phone' && styles.methodTabActive]} onPress={() => { setMethod('phone'); setError(null); setInfo(null); }}>
                  <Ionicons name="phone-portrait" size={14} color={method === 'phone' ? '#4F46E5' : '#6B7280'} />
                  <Text style={[styles.methodText, method === 'phone' && styles.methodTextActive]}>Phone OTP</Text>
                </Pressable>
              </View>

              {method === 'email' ? (
                <>
                  {mode === 'signup' && (
                    <Field icon="person-outline" placeholder="Full name" value={fullName} onChangeText={setFullName} />
                  )}
                  <Field icon="mail-outline" placeholder="Email address" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
                  <Field icon="lock-closed-outline" placeholder="Password (min 6 chars)" value={password} onChangeText={setPassword} secureTextEntry />
                  {error && <Text style={styles.err}>{error}</Text>}
                  {info && <Text style={styles.info}>{info}</Text>}
                  <Pressable style={[styles.primary, loading && { opacity: 0.6 }]} onPress={submitEmail} disabled={loading}>
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>{mode === 'signin' ? 'Sign in' : 'Create account'}</Text>}
                  </Pressable>
                </>
              ) : (
                <>
                  {!otpSent ? (
                    <>
                      <Field icon="call-outline" placeholder="+91 9876543210" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
                      {error && <Text style={styles.err}>{error}</Text>}
                      {info && <Text style={styles.info}>{info}</Text>}
                      <Pressable style={[styles.primary, loading && { opacity: 0.6 }]} onPress={submitPhoneSend} disabled={loading}>
                        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Send OTP</Text>}
                      </Pressable>
                    </>
                  ) : (
                    <>
                      <View style={styles.otpBox}>
                        <Ionicons name="checkmark-circle" size={18} color="#10B981" />
                        <Text style={styles.otpSent}>OTP sent to {phone}</Text>
                      </View>
                      <Field icon="keypad-outline" placeholder="Enter 6-digit OTP" value={otp} onChangeText={setOtp} keyboardType="number-pad" />
                      {error && <Text style={styles.err}>{error}</Text>}
                      <Pressable style={[styles.primary, loading && { opacity: 0.6 }]} onPress={submitPhoneVerify} disabled={loading}>
                        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Verify & sign in</Text>}
                      </Pressable>
                      <Pressable onPress={() => { setOtpSent(false); setOtp(''); setError(null); setInfo(null); }}>
                        <Text style={styles.altLink}>Change phone number</Text>
                      </Pressable>
                    </>
                  )}
                </>
              )}

              <View style={styles.dividerRow}>
                <View style={styles.divider} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.divider} />
              </View>

              <Pressable onPress={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(null); setInfo(null); }}>
                <Text style={styles.switchLink}>
                  {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
                  <Text style={{ color: '#4F46E5', fontWeight: '800' }}>{mode === 'signin' ? 'Sign up' : 'Sign in'}</Text>
                </Text>
              </Pressable>

              <View style={styles.trustRow}>
                <Ionicons name="shield-checkmark" size={13} color="#10B981" />
                <Text style={styles.trustText}>Your data is encrypted and never shared</Text>
              </View>
              <Pressable onPress={close} style={{ paddingVertical: 10 }}>
                <Text style={styles.cancel}>Maybe later</Text>
              </Pressable>
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function Field({ icon, ...rest }: { icon: any } & React.ComponentProps<typeof TextInput>) {
  return (
    <View style={styles.field}>
      <Ionicons name={icon} size={18} color="#6B7280" />
      <TextInput placeholderTextColor="#9CA3AF" style={styles.input} {...rest} />
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 28, maxHeight: '92%' },
  handle: { width: 36, height: 4, borderRadius: 2, backgroundColor: '#E5E7EB', alignSelf: 'center', marginVertical: 8 },
  logoWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4, marginBottom: 14 },
  logo: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#4F46E5', alignItems: 'center', justifyContent: 'center' },
  brand: { fontSize: 18, fontWeight: '800', color: '#111827' },
  title: { fontSize: 22, fontWeight: '800', color: '#111827' },
  sub: { fontSize: 13, color: '#6B7280', marginTop: 4, marginBottom: 16, lineHeight: 18 },
  methodTabs: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  methodTab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 10, backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#F3F4F6' },
  methodTabActive: { backgroundColor: '#EEF2FF', borderColor: '#4F46E5' },
  methodText: { fontSize: 13, fontWeight: '700', color: '#6B7280' },
  methodTextActive: { color: '#4F46E5' },
  field: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 14, marginBottom: 10 },
  input: { flex: 1, paddingVertical: 13, fontSize: 14, color: '#111827' },
  err: { color: '#EF4444', fontSize: 12, marginBottom: 8, fontWeight: '600' },
  info: { color: '#047857', fontSize: 12, marginBottom: 8, fontWeight: '600' },
  primary: { backgroundColor: '#4F46E5', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 4 },
  primaryText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  altLink: { textAlign: 'center', color: '#6B7280', fontSize: 13, marginTop: 12, fontWeight: '600' },
  otpBox: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#D1FAE5', padding: 10, borderRadius: 10, marginBottom: 10 },
  otpSent: { fontSize: 12, color: '#047857', fontWeight: '700' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 16 },
  divider: { flex: 1, height: 1, backgroundColor: '#E5E7EB' },
  dividerText: { fontSize: 11, color: '#9CA3AF', fontWeight: '600' },
  switchLink: { textAlign: 'center', fontSize: 13, color: '#6B7280' },
  trustRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, marginTop: 14 },
  trustText: { fontSize: 11, color: '#6B7280', fontWeight: '600' },
  cancel: { textAlign: 'center', color: '#9CA3AF', fontSize: 12, fontWeight: '700' },
});
