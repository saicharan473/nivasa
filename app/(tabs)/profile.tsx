import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Image, Modal, TextInput, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp, UserRole } from '../context/AppContext';

const ROLES: { role: UserRole; icon: any; desc: string; color: string }[] = [
  { role: 'Tenant', icon: 'person', desc: 'Search & rent properties', color: '#4F46E5' },
  { role: 'Owner', icon: 'home', desc: 'List & manage your properties', color: '#10B981' },
  { role: 'PG Manager', icon: 'business', desc: 'Manage PG operations', color: '#F59E0B' },
  { role: 'Broker', icon: 'briefcase', desc: 'Earn commissions on deals', color: '#8B5CF6' },
  { role: 'Admin', icon: 'shield-checkmark', desc: 'Platform moderation', color: '#EF4444' },
];

export default function Profile() {
  const { user, profile, authLoading, setShowAuthModal, signOut, updateProfile, role, setRole, savedIds, bookings } = useApp();
  const [showRoles, setShowRoles] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showNewsletter, setShowNewsletter] = useState(false);
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  if (authLoading) {
    return (
      <SafeAreaView style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator color="#4F46E5" />
      </SafeAreaView>
    );
  }

  // Signed-out state
  if (!user) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top']}>
        <View style={styles.header}><Text style={styles.title}>Profile</Text></View>
        <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
          <View style={styles.signedOut}>
            <View style={styles.signedOutIcon}><Ionicons name="person-circle-outline" size={64} color="#4F46E5" /></View>
            <Text style={styles.signedOutTitle}>Sign in to RentSmart</Text>
            <Text style={styles.signedOutSub}>Save properties, chat with owners, book visits, and get AI-powered recommendations</Text>
            <Pressable style={styles.signInBtn} onPress={() => setShowAuthModal(true)}>
              <Text style={styles.signInBtnText}>Sign in or create account</Text>
            </Pressable>
            <View style={styles.benefitsGrid}>
              {[
                { i: 'heart', t: 'Save favorites' },
                { i: 'chatbubbles', t: 'Chat with owners' },
                { i: 'calendar', t: 'Book visits' },
                { i: 'sparkles', t: 'AI matches' },
              ].map(b => (
                <View key={b.t} style={styles.benefit}>
                  <Ionicons name={b.i as any} size={18} color="#4F46E5" />
                  <Text style={styles.benefitText}>{b.t}</Text>
                </View>
              ))}
            </View>
          </View>
          <Section title="Help & support">
            <Row icon="help-circle-outline" label="Help center" />
            <Row icon="document-outline" label="Terms & privacy" />
          </Section>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Signed-in state
  const displayName = profile?.full_name || user.email?.split('@')[0] || 'User';
  const displayEmail = profile?.email || user.email || profile?.phone || user.phone || '';

  const subscribe = async () => {
    if (!email.includes('@')) return Alert.alert('Invalid email', 'Please enter a valid email');
    setSubscribing(true);
    try {
      await fetch('https://famous.ai/api/crm/6a0ae40a5c2cb1c08ad52fbc/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name: displayName, source: 'profile-newsletter', tags: ['newsletter', 'rental-app'] }),
      });
      setSubscribed(true);
      setTimeout(() => { setShowNewsletter(false); setSubscribed(false); setEmail(''); }, 1500);
    } catch (e) { Alert.alert('Error', 'Could not subscribe'); }
    finally { setSubscribing(false); }
  };

  const stats = [
    { label: 'Saved', value: savedIds.length, icon: 'heart' as const, color: '#EF4444' },
    { label: 'Visits', value: bookings.filter(b => b.type === 'visit').length, icon: 'walk' as const, color: '#4F46E5' },
    { label: 'Trust', value: `${profile?.trust_score ?? 50}`, icon: 'shield-checkmark' as const, color: '#10B981' },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
          <Pressable style={styles.headerBtn}><Ionicons name="settings-outline" size={22} color="#111827" /></Pressable>
        </View>

        <View style={styles.profileCard}>
          <Image source={{ uri: profile?.avatar_url || `https://i.pravatar.cc/200?u=${user.id}` }} style={styles.avatar} />
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.contact}>{displayEmail}</Text>
          <View style={styles.verifyRow}>
            <Ionicons name={profile?.kyc_verified ? 'shield-checkmark' : 'shield-outline'} size={14} color={profile?.kyc_verified ? '#10B981' : '#9CA3AF'} />
            <Text style={[styles.verifyText, !profile?.kyc_verified && { color: '#9CA3AF' }]}>{profile?.kyc_verified ? 'KYC Verified' : 'Complete KYC'}</Text>
          </View>
          {profile?.bio && <Text style={styles.bio}>{profile.bio}</Text>}
          <Pressable style={styles.editBtn} onPress={() => setShowEdit(true)}>
            <Ionicons name="pencil" size={13} color="#4F46E5" />
            <Text style={styles.editText}>Edit profile</Text>
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          {stats.map(s => (
            <View key={s.label} style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: s.color + '15' }]}>
                <Ionicons name={s.icon} size={18} color={s.color} />
              </View>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        <Pressable style={styles.roleCard} onPress={() => setShowRoles(true)}>
          <View style={styles.roleIcon}><Ionicons name="swap-horizontal" size={20} color="#fff" /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.roleLabel}>Currently active</Text>
            <Text style={styles.roleName}>{role} Mode</Text>
          </View>
          <View style={styles.roleSwitch}>
            <Text style={styles.roleSwitchText}>Switch</Text>
            <Ionicons name="chevron-forward" size={16} color="#fff" />
          </View>
        </Pressable>

        <Section title="Account">
          <Row icon="card-outline" label="Payments & wallet" badge="₹2,400 wallet" />
          <Row icon="document-text-outline" label="Documents & KYC" badge={profile?.kyc_verified ? 'Verified' : 'Pending'} badgeColor={profile?.kyc_verified ? '#10B981' : '#F59E0B'} />
          <Row icon="location-outline" label="Saved addresses" />
          <Row icon="key-outline" label="My rentals & agreements" />
        </Section>

        <Section title="Preferences">
          <Row icon="sparkles-outline" label="AI recommendation settings" />
          <Row icon="people-outline" label="Roommate preferences" onPress={() => setShowEdit(true)} />
          <Row icon="notifications-outline" label="Notifications" />
          <Row icon="moon-outline" label="Appearance" badge="Light" />
        </Section>

        <Section title="Support & Trust">
          <Row icon="shield-checkmark-outline" label="Trust & safety center" />
          <Row icon="help-circle-outline" label="Help center" />
          <Row icon="chatbubble-ellipses-outline" label="Contact support" />
          <Row icon="flag-outline" label="Report a problem" />
        </Section>

        <Section title="More">
          <Row icon="mail-outline" label="Subscribe to newsletter" onPress={() => setShowNewsletter(true)} />
          <Row icon="share-social-outline" label="Refer & earn ₹500" badge="New" badgeColor="#F59E0B" />
          <Row icon="document-outline" label="Terms & privacy" />
          <Row icon="log-out-outline" label="Sign out" color="#EF4444" onPress={() => {
            Alert.alert('Sign out?', 'You will need to sign in again to book visits and chat.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Sign out', style: 'destructive', onPress: () => signOut() },
            ]);
          }} />
        </Section>

        <Text style={styles.version}>RentSmart v1.0.0</Text>
      </ScrollView>

      {/* Role switch modal */}
      <Modal visible={showRoles} animationType="slide" transparent onRequestClose={() => setShowRoles(false)}>
        <Pressable style={styles.modalBg} onPress={() => setShowRoles(false)}>
          <Pressable style={styles.roleSheet} onPress={() => {}}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Switch role</Text>
            <Text style={styles.sheetSub}>Use one account across all platform roles</Text>
            {ROLES.map(r => (
              <Pressable key={r.role} style={[styles.roleOpt, role === r.role && styles.roleOptActive]} onPress={() => { setRole(r.role); setShowRoles(false); }}>
                <View style={[styles.roleOptIcon, { backgroundColor: r.color + '15' }]}>
                  <Ionicons name={r.icon} size={20} color={r.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.roleOptName}>{r.role}</Text>
                  <Text style={styles.roleOptDesc}>{r.desc}</Text>
                </View>
                {role === r.role && <Ionicons name="checkmark-circle" size={22} color="#4F46E5" />}
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Newsletter modal */}
      <Modal visible={showNewsletter} animationType="fade" transparent onRequestClose={() => setShowNewsletter(false)}>
        <Pressable style={styles.modalBg} onPress={() => setShowNewsletter(false)}>
          <Pressable style={styles.newsletterCard} onPress={() => {}}>
            <View style={styles.nlIcon}><Ionicons name="mail" size={28} color="#4F46E5" /></View>
            <Text style={styles.nlTitle}>Stay in the loop</Text>
            <Text style={styles.nlSub}>Weekly market insights, new listings, and rental tips</Text>
            {subscribed ? (
              <View style={styles.successBox}>
                <Ionicons name="checkmark-circle" size={32} color="#10B981" />
                <Text style={styles.successText}>Subscribed!</Text>
              </View>
            ) : (
              <>
                <TextInput value={email} onChangeText={setEmail} placeholder="your@email.com" placeholderTextColor="#9CA3AF" keyboardType="email-address" autoCapitalize="none" style={styles.nlInput} />
                <Pressable style={[styles.nlBtn, subscribing && { opacity: 0.6 }]} onPress={subscribe} disabled={subscribing}>
                  <Text style={styles.nlBtnText}>{subscribing ? 'Subscribing...' : 'Subscribe'}</Text>
                </Pressable>
                <Pressable onPress={() => setShowNewsletter(false)}><Text style={styles.nlCancel}>Maybe later</Text></Pressable>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      <EditProfileModal visible={showEdit} onClose={() => setShowEdit(false)} />
    </SafeAreaView>
  );
}

function EditProfileModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { profile, updateProfile } = useApp();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [city, setCity] = useState(profile?.preferred_city || 'Bengaluru');
  const [budget, setBudget] = useState(String(profile?.preferred_budget_max || ''));
  const [smoking, setSmoking] = useState(!!profile?.smoking);
  const [drinking, setDrinking] = useState(!!profile?.drinking);
  const [saving, setSaving] = useState(false);

  React.useEffect(() => {
    if (visible && profile) {
      setFullName(profile.full_name || '');
      setPhone(profile.phone || '');
      setBio(profile.bio || '');
      setCity(profile.preferred_city || 'Bengaluru');
      setBudget(String(profile.preferred_budget_max || ''));
      setSmoking(!!profile.smoking);
      setDrinking(!!profile.drinking);
    }
  }, [visible, profile]);

  const save = async () => {
    setSaving(true);
    const { error } = await updateProfile({
      full_name: fullName,
      phone,
      bio,
      preferred_city: city,
      preferred_budget_max: budget ? parseInt(budget, 10) : null,
      smoking,
      drinking,
    });
    setSaving(false);
    if (error) return Alert.alert('Error', error);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} presentationStyle="pageSheet">
      <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
        <View style={styles.editHeader}>
          <Pressable onPress={onClose}><Ionicons name="close" size={24} color="#111827" /></Pressable>
          <Text style={styles.editTitle}>Edit profile</Text>
          <Pressable onPress={save} disabled={saving}>
            <Text style={[styles.editSave, saving && { opacity: 0.5 }]}>{saving ? 'Saving...' : 'Save'}</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
          <Text style={styles.fLabel}>Full name</Text>
          <TextInput value={fullName} onChangeText={setFullName} style={styles.fInput} placeholder="Your name" placeholderTextColor="#9CA3AF" />
          <Text style={styles.fLabel}>Phone</Text>
          <TextInput value={phone} onChangeText={setPhone} style={styles.fInput} placeholder="+91 9876543210" placeholderTextColor="#9CA3AF" keyboardType="phone-pad" />
          <Text style={styles.fLabel}>Bio</Text>
          <TextInput value={bio} onChangeText={setBio} style={[styles.fInput, { height: 80, textAlignVertical: 'top' }]} placeholder="A short intro about yourself" placeholderTextColor="#9CA3AF" multiline />
          <Text style={styles.fLabel}>Preferred city</Text>
          <TextInput value={city} onChangeText={setCity} style={styles.fInput} placeholder="Bengaluru" placeholderTextColor="#9CA3AF" />
          <Text style={styles.fLabel}>Max budget (₹/month)</Text>
          <TextInput value={budget} onChangeText={setBudget} style={styles.fInput} placeholder="50000" placeholderTextColor="#9CA3AF" keyboardType="number-pad" />
          <Text style={styles.fLabel}>Roommate preferences</Text>
          <View style={styles.prefRow}>
            <Pressable style={styles.prefToggle} onPress={() => setSmoking(v => !v)}>
              <Ionicons name={smoking ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={smoking ? '#4F46E5' : '#9CA3AF'} />
              <Text style={styles.prefLabel}>Smoking allowed</Text>
            </Pressable>
            <Pressable style={styles.prefToggle} onPress={() => setDrinking(v => !v)}>
              <Ionicons name={drinking ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={drinking ? '#4F46E5' : '#9CA3AF'} />
              <Text style={styles.prefLabel}>Drinking allowed</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

function Row({ icon, label, badge, badgeColor, color, onPress }: { icon: any; label: string; badge?: string; badgeColor?: string; color?: string; onPress?: () => void }) {
  return (
    <Pressable style={styles.row} onPress={onPress}>
      <Ionicons name={icon} size={20} color={color || '#374151'} />
      <Text style={[styles.rowLabel, color && { color }]}>{label}</Text>
      {badge && (
        <View style={[styles.rowBadge, badgeColor && { backgroundColor: badgeColor + '20' }]}>
          <Text style={[styles.rowBadgeText, badgeColor && { color: badgeColor }]}>{badge}</Text>
        </View>
      )}
      <Ionicons name="chevron-forward" size={16} color="#D1D5DB" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10 },
  title: { fontSize: 26, fontWeight: '800', color: '#111827' },
  headerBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center' },
  signedOut: { alignItems: 'center', padding: 24, paddingTop: 30 },
  signedOutIcon: { width: 110, height: 110, borderRadius: 55, backgroundColor: '#EEF2FF', alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  signedOutTitle: { fontSize: 22, fontWeight: '800', color: '#111827', marginBottom: 6 },
  signedOutSub: { fontSize: 13, color: '#6B7280', textAlign: 'center', maxWidth: 300, lineHeight: 19, marginBottom: 22 },
  signInBtn: { backgroundColor: '#4F46E5', paddingHorizontal: 28, paddingVertical: 13, borderRadius: 12, marginBottom: 28 },
  signInBtnText: { color: '#fff', fontSize: 14, fontWeight: '800' },
  benefitsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  benefit: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#F9FAFB', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  benefitText: { fontSize: 12, color: '#374151', fontWeight: '600' },
  profileCard: { alignItems: 'center', paddingVertical: 16, paddingHorizontal: 16 },
  avatar: { width: 92, height: 92, borderRadius: 46, backgroundColor: '#E5E7EB', marginBottom: 10 },
  name: { fontSize: 19, fontWeight: '800', color: '#111827' },
  contact: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  verifyRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  verifyText: { fontSize: 12, color: '#10B981', fontWeight: '700' },
  bio: { fontSize: 13, color: '#6B7280', marginTop: 6, textAlign: 'center', maxWidth: 280 },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 10, backgroundColor: '#EEF2FF', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8 },
  editText: { color: '#4F46E5', fontSize: 12, fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginBottom: 16 },
  statCard: { flex: 1, alignItems: 'center', backgroundColor: '#F9FAFB', borderRadius: 14, padding: 14 },
  statIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  statValue: { fontSize: 17, fontWeight: '800', color: '#111827' },
  statLabel: { fontSize: 11, color: '#6B7280', marginTop: 2 },
  roleCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#4F46E5', marginHorizontal: 16, padding: 14, borderRadius: 14, marginBottom: 20 },
  roleIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  roleLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '600' },
  roleName: { color: '#fff', fontSize: 15, fontWeight: '800', marginTop: 1 },
  roleSwitch: { flexDirection: 'row', alignItems: 'center', gap: 2, backgroundColor: 'rgba(255,255,255,0.2)', paddingLeft: 12, paddingRight: 8, paddingVertical: 7, borderRadius: 8 },
  roleSwitchText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#6B7280', marginBottom: 8, paddingHorizontal: 16, textTransform: 'uppercase', letterSpacing: 0.5 },
  sectionBody: { marginHorizontal: 16, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#F3F4F6' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  rowLabel: { flex: 1, fontSize: 14, color: '#111827', fontWeight: '500' },
  rowBadge: { backgroundColor: '#F3F4F6', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  rowBadgeText: { fontSize: 11, color: '#374151', fontWeight: '700' },
  version: { textAlign: 'center', fontSize: 11, color: '#9CA3AF', marginTop: 4 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  roleSheet: { backgroundColor: '#fff', borderRadius: 20, padding: 18, paddingTop: 8 },
  sheetHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: '#E5E7EB', alignSelf: 'center', marginBottom: 14 },
  sheetTitle: { fontSize: 18, fontWeight: '800', color: '#111827' },
  sheetSub: { fontSize: 12, color: '#6B7280', marginTop: 3, marginBottom: 14 },
  roleOpt: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#F3F4F6', marginBottom: 8 },
  roleOptActive: { borderColor: '#4F46E5', backgroundColor: '#EEF2FF' },
  roleOptIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  roleOptName: { fontSize: 14, fontWeight: '700', color: '#111827' },
  roleOptDesc: { fontSize: 11, color: '#6B7280', marginTop: 1 },
  newsletterCard: { backgroundColor: '#fff', borderRadius: 20, padding: 24, alignItems: 'center' },
  nlIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#EEF2FF', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  nlTitle: { fontSize: 19, fontWeight: '800', color: '#111827' },
  nlSub: { fontSize: 13, color: '#6B7280', textAlign: 'center', marginTop: 6, marginBottom: 16 },
  nlInput: { width: '100%', backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 11, fontSize: 14, color: '#111827', marginBottom: 10 },
  nlBtn: { width: '100%', backgroundColor: '#4F46E5', paddingVertical: 12, borderRadius: 10, alignItems: 'center', marginBottom: 10 },
  nlBtnText: { color: '#fff', fontSize: 14, fontWeight: '800' },
  nlCancel: { fontSize: 13, color: '#6B7280', fontWeight: '600' },
  successBox: { alignItems: 'center', paddingVertical: 12 },
  successText: { fontSize: 15, fontWeight: '800', color: '#10B981', marginTop: 8 },
  editHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  editTitle: { fontSize: 17, fontWeight: '800', color: '#111827' },
  editSave: { fontSize: 14, fontWeight: '800', color: '#4F46E5' },
  fLabel: { fontSize: 13, fontWeight: '700', color: '#374151', marginBottom: 6, marginTop: 12 },
  fInput: { backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 11, fontSize: 14, color: '#111827' },
  prefRow: { gap: 8 },
  prefToggle: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, backgroundColor: '#F9FAFB', borderRadius: 10 },
  prefLabel: { fontSize: 14, color: '#111827', fontWeight: '600' },
});
