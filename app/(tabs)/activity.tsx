import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useApp } from '../context/AppContext';
import { PROPERTIES } from '../data/properties';
import { PropertyCard } from '../components/PropertyCard';

const TABS = ['Saved', 'Bookings', 'Visits', 'Roommates'] as const;
type Tab = typeof TABS[number];

export default function Activity() {
  const [tab, setTab] = useState<Tab>('Saved');
  const { savedIds, bookings } = useApp();
  const saved = PROPERTIES.filter(p => savedIds.includes(p.id));
  const visits = bookings.filter(b => b.type === 'visit');
  const bookingItems = bookings.filter(b => b.type === 'booking');

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Activity</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow} style={{ flexGrow: 0 }}>
        {TABS.map(t => (
          <Pressable key={t} style={[styles.tabBtn, tab === t && styles.tabBtnActive]} onPress={() => setTab(t)}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text>
            {t === 'Saved' && savedIds.length > 0 && (
              <View style={[styles.tabBadge, tab === t && { backgroundColor: '#fff' }]}>
                <Text style={[styles.tabBadgeText, tab === t && { color: '#4F46E5' }]}>{savedIds.length}</Text>
              </View>
            )}
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        {tab === 'Saved' && (
          saved.length === 0 ? (
            <EmptyState icon="heart-outline" title="No saved properties" sub="Tap the heart on any property to save it" />
          ) : (
            <>
              <Text style={styles.sectionTitle}>{saved.length} saved properties</Text>
              {saved.map(p => <PropertyCard key={p.id} property={p} />)}
            </>
          )
        )}
        {tab === 'Bookings' && (
          bookingItems.length === 0 ? (
            <EmptyState icon="calendar-outline" title="No bookings yet" sub="Your confirmed bookings will appear here" />
          ) : (
            bookingItems.map(b => <BookingItem key={b.id} booking={b} />)
          )
        )}
        {tab === 'Visits' && (
          visits.length === 0 ? (
            <EmptyState icon="walk-outline" title="No visits scheduled" sub="Schedule a visit from any property page" />
          ) : (
            visits.map(b => <BookingItem key={b.id} booking={b} />)
          )
        )}
        {tab === 'Roommates' && <RoommatesTab />}
      </ScrollView>
    </SafeAreaView>
  );
}

function BookingItem({ booking }: { booking: any }) {
  const property = PROPERTIES.find(p => p.id === booking.propertyId);
  if (!property) return null;
  return (
    <Pressable style={styles.bookingCard} onPress={() => router.push(`/property/${property.id}`)}>
      <Image source={{ uri: property.images[0] }} style={styles.bookingImg} />
      <View style={{ flex: 1 }}>
        <View style={styles.bookingTop}>
          <View style={[styles.statusChip, booking.status === 'Confirmed' ? styles.statusGreen : styles.statusAmber]}>
            <Text style={[styles.statusText, booking.status === 'Confirmed' ? { color: '#047857' } : { color: '#92400E' }]}>{booking.status}</Text>
          </View>
          <Text style={styles.bookingType}>{booking.type === 'visit' ? 'Visit scheduled' : 'Booking'}</Text>
        </View>
        <Text style={styles.bookingTitle} numberOfLines={1}>{property.title}</Text>
        <View style={styles.bookingMeta}>
          <Ionicons name="calendar-outline" size={12} color="#6B7280" />
          <Text style={styles.bookingMetaText}>{new Date(booking.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
        </View>
        <View style={styles.bookingMeta}>
          <Ionicons name="location-outline" size={12} color="#6B7280" />
          <Text style={styles.bookingMetaText} numberOfLines={1}>{property.location}</Text>
        </View>
      </View>
    </Pressable>
  );
}

function RoommatesTab() {
  const matches = [
    { name: 'Arjun Mehta', age: 26, prof: 'Software Engineer', score: 94, img: 'https://i.pravatar.cc/150?img=33', tags: ['Non-smoker', 'Early riser', 'Vegetarian'] },
    { name: 'Sneha Iyer', age: 24, prof: 'Product Designer', score: 91, img: 'https://i.pravatar.cc/150?img=44', tags: ['Yoga enthusiast', 'Pet lover', 'Clean freak'] },
    { name: 'Rohan Das', age: 28, prof: 'Marketing Manager', score: 88, img: 'https://i.pravatar.cc/150?img=15', tags: ['Night owl', 'Foodie', 'Social'] },
    { name: 'Priya Nair', age: 25, prof: 'Data Scientist', score: 86, img: 'https://i.pravatar.cc/150?img=47', tags: ['Quiet', 'Bookworm', 'Vegetarian'] },
  ];
  return (
    <>
      <View style={styles.aiBanner}>
        <Ionicons name="sparkles" size={22} color="#fff" />
        <View style={{ flex: 1 }}>
          <Text style={styles.aiBannerTitle}>AI Roommate Matching</Text>
          <Text style={styles.aiBannerSub}>4 high-compatibility matches found based on your lifestyle</Text>
        </View>
      </View>
      {matches.map((m, i) => (
        <View key={i} style={styles.matchCard}>
          <Image source={{ uri: m.img }} style={styles.matchAvatar} />
          <View style={{ flex: 1 }}>
            <View style={styles.matchTop}>
              <Text style={styles.matchName}>{m.name}, {m.age}</Text>
              <View style={styles.scoreChip}>
                <Ionicons name="flame" size={11} color="#F59E0B" />
                <Text style={styles.scoreText}>{m.score}%</Text>
              </View>
            </View>
            <Text style={styles.matchProf}>{m.prof}</Text>
            <View style={styles.matchTags}>
              {m.tags.map(t => <View key={t} style={styles.matchTag}><Text style={styles.matchTagText}>{t}</Text></View>)}
            </View>
            <View style={styles.matchActions}>
              <Pressable style={styles.matchBtnPri}><Ionicons name="chatbubble" size={13} color="#fff" /><Text style={styles.matchBtnPriText}>Connect</Text></Pressable>
              <Pressable style={styles.matchBtnSec}><Text style={styles.matchBtnSecText}>View profile</Text></Pressable>
            </View>
          </View>
        </View>
      ))}
    </>
  );
}

function EmptyState({ icon, title, sub }: { icon: any; title: string; sub: string }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={36} color="#9CA3AF" />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptySub}>{sub}</Text>
      <Pressable style={styles.emptyBtn} onPress={() => router.push('/search')}>
        <Text style={styles.emptyBtnText}>Browse properties</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10 },
  title: { fontSize: 26, fontWeight: '800', color: '#111827' },
  tabsRow: { paddingHorizontal: 16, gap: 8, paddingBottom: 12 },
  tabBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, backgroundColor: '#F3F4F6' },
  tabBtnActive: { backgroundColor: '#4F46E5' },
  tabText: { fontSize: 13, color: '#374151', fontWeight: '600' },
  tabTextActive: { color: '#fff', fontWeight: '700' },
  tabBadge: { backgroundColor: '#4F46E5', minWidth: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  tabBadgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#6B7280', marginBottom: 12 },
  bookingCard: { flexDirection: 'row', gap: 12, padding: 12, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#F3F4F6', marginBottom: 12 },
  bookingImg: { width: 86, height: 86, borderRadius: 10, backgroundColor: '#E5E7EB' },
  bookingTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  statusChip: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  statusGreen: { backgroundColor: '#D1FAE5' },
  statusAmber: { backgroundColor: '#FEF3C7' },
  statusText: { fontSize: 10, fontWeight: '800' },
  bookingType: { fontSize: 11, color: '#6B7280', fontWeight: '600' },
  bookingTitle: { fontSize: 14, fontWeight: '700', color: '#111827', marginBottom: 6 },
  bookingMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  bookingMetaText: { fontSize: 12, color: '#6B7280', flex: 1 },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyIcon: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: '#111827' },
  emptySub: { fontSize: 13, color: '#6B7280', marginTop: 4, textAlign: 'center', maxWidth: 240 },
  emptyBtn: { marginTop: 18, backgroundColor: '#4F46E5', paddingHorizontal: 22, paddingVertical: 11, borderRadius: 10 },
  emptyBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  aiBanner: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#4F46E5', padding: 14, borderRadius: 14, marginBottom: 14 },
  aiBannerTitle: { color: '#fff', fontSize: 14, fontWeight: '800' },
  aiBannerSub: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 2 },
  matchCard: { flexDirection: 'row', gap: 12, padding: 14, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#F3F4F6', marginBottom: 12 },
  matchAvatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#E5E7EB' },
  matchTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  matchName: { fontSize: 15, fontWeight: '800', color: '#111827' },
  scoreChip: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#FEF3C7', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  scoreText: { fontSize: 11, fontWeight: '800', color: '#92400E' },
  matchProf: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  matchTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 8 },
  matchTag: { backgroundColor: '#EEF2FF', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  matchTagText: { fontSize: 10, color: '#4F46E5', fontWeight: '600' },
  matchActions: { flexDirection: 'row', gap: 8, marginTop: 10 },
  matchBtnPri: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#4F46E5', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8 },
  matchBtnPriText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  matchBtnSec: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8, borderWidth: 1, borderColor: '#E5E7EB' },
  matchBtnSecText: { color: '#374151', fontSize: 12, fontWeight: '700' },
});
