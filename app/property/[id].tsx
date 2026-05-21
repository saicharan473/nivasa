import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Image, Dimensions, Modal, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { PROPERTIES } from '../data/properties';
import { useApp } from '../context/AppContext';

const { width: W } = Dimensions.get('window');

const REVIEWS = [
  { id: 'r1', name: 'Ananya S.', avatar: 'https://i.pravatar.cc/150?img=44', rating: 5, date: '2 weeks ago', text: 'Absolutely loved the place! Owner was super responsive and the amenities are top notch.' },
  { id: 'r2', name: 'Rahul M.', avatar: 'https://i.pravatar.cc/150?img=12', rating: 4, date: '1 month ago', text: 'Great location and clean rooms. Food quality could be slightly better but overall happy.' },
  { id: 'r3', name: 'Priya K.', avatar: 'https://i.pravatar.cc/150?img=47', rating: 5, date: '2 months ago', text: 'Felt very safe as a working professional. Highly recommend for women.' },
];

export default function PropertyDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const property = PROPERTIES.find(p => p.id === id);
  const { isSaved, toggleSaved, addBooking, requireAuth, user } = useApp();

  const [imgIdx, setImgIdx] = useState(0);
  const [showVisit, setShowVisit] = useState(false);
  const [showBook, setShowBook] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  if (!property) {
    return (
      <SafeAreaView style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text>Property not found</Text>
        <Pressable onPress={() => router.back()}><Text>Go back</Text></Pressable>
      </SafeAreaView>
    );
  }

  const saved = isSaved(property.id);
  const nextDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i + 1);
    return { iso: d.toISOString().split('T')[0], day: d.toLocaleDateString('en-IN', { weekday: 'short' }), date: d.getDate() };
  });

  const handleVisit = () => {
    if (!selectedDate) return Alert.alert('Pick a date', 'Please select a visit date first');
    addBooking({ propertyId: property.id, type: 'visit', date: selectedDate });
    setShowVisit(false);
    setSelectedDate(null);
    Alert.alert('Visit scheduled!', `Your visit on ${new Date(selectedDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })} is confirmed.`);
  };

  const handleBook = () => {
    addBooking({ propertyId: property.id, type: 'booking', date: property.availableFrom });
    setShowBook(false);
    Alert.alert('Booking request sent!', 'The owner has been notified. You will hear back within 24 hours.');
  };

  const totalMove = property.price + property.deposit;

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 }}>
        {/* Image gallery */}
        <View style={styles.galleryWrap}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={e => setImgIdx(Math.round(e.nativeEvent.contentOffset.x / W))}
          >
            {property.images.map((img, i) => (
              <Image key={i} source={{ uri: img }} style={styles.galleryImg} />
            ))}
          </ScrollView>
          <SafeAreaView style={styles.galleryTop} edges={['top']}>
            <View style={styles.galleryTopRow}>
              <Pressable style={styles.iconBtn} onPress={() => router.back()}>
                <Ionicons name="chevron-back" size={22} color="#111827" />
              </Pressable>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Pressable style={styles.iconBtn}>
                  <Ionicons name="share-social-outline" size={20} color="#111827" />
                </Pressable>
                <Pressable style={styles.iconBtn} onPress={() => toggleSaved(property.id)}>
                  <Ionicons name={saved ? 'heart' : 'heart-outline'} size={20} color={saved ? '#EF4444' : '#111827'} />
                </Pressable>
              </View>
            </View>
          </SafeAreaView>
          <View style={styles.imgCounter}>
            <Ionicons name="image-outline" size={12} color="#fff" />
            <Text style={styles.imgCounterText}>{imgIdx + 1} / {property.images.length}</Text>
          </View>
          <View style={styles.galleryActions}>
            <Pressable style={styles.gAct}>
              <Ionicons name="play-circle" size={14} color="#fff" />
              <Text style={styles.gActText}>Video tour</Text>
            </Pressable>
            <Pressable style={styles.gAct}>
              <Ionicons name="scan" size={14} color="#fff" />
              <Text style={styles.gActText}>360° view</Text>
            </Pressable>
          </View>
        </View>

        {/* Title section */}
        <View style={styles.section}>
          <View style={styles.badgesRow}>
            {property.verified && (
              <View style={[styles.badge, { backgroundColor: '#D1FAE5' }]}>
                <Ionicons name="shield-checkmark" size={11} color="#047857" />
                <Text style={[styles.badgeText, { color: '#047857' }]}>Verified</Text>
              </View>
            )}
            {property.instantBook && (
              <View style={[styles.badge, { backgroundColor: '#EEF2FF' }]}>
                <Ionicons name="flash" size={11} color="#4F46E5" />
                <Text style={[styles.badgeText, { color: '#4F46E5' }]}>Instant Book</Text>
              </View>
            )}
            <View style={[styles.badge, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="star" size={11} color="#92400E" />
              <Text style={[styles.badgeText, { color: '#92400E' }]}>{property.rating} ({property.reviews})</Text>
            </View>
          </View>
          <Text style={styles.title}>{property.title}</Text>
          <View style={styles.locRow}>
            <Ionicons name="location" size={14} color="#6B7280" />
            <Text style={styles.locText}>{property.location}, {property.city}</Text>
          </View>
          <View style={styles.metaCards}>
            <MetaCard icon="bed" label={`${property.bedrooms} BHK`} />
            <MetaCard icon="resize" label={`${property.sqft} sqft`} />
            <MetaCard icon="people" label={property.gender} />
            <MetaCard icon="cube" label={property.furnishing.split(' ')[0]} />
          </View>
        </View>

        {/* AI Summary */}
        <View style={styles.aiBox}>
          <View style={styles.aiHeader}>
            <Ionicons name="sparkles" size={16} color="#4F46E5" />
            <Text style={styles.aiTitle}>AI Property Summary</Text>
          </View>
          <Text style={styles.aiText}>
            This <Text style={{ fontWeight: '700' }}>{property.type.toLowerCase()}</Text> scores <Text style={{ fontWeight: '700', color: '#10B981' }}>{property.trustScore}/100</Text> on trust. Located in a {property.area === 'Koramangala' || property.area === 'Indiranagar' ? 'prime' : 'well-connected'} area with safety score of {property.safetyScore}. Excellent value for {property.gender === 'Female' ? 'women' : 'professionals'} with {property.foodIncluded ? 'meals included' : 'flexible food options'}.
          </Text>
        </View>

        {/* Price breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pricing breakdown</Text>
          <View style={styles.priceBox}>
            <PriceRow label="Monthly rent" value={property.price} />
            <PriceRow label="Security deposit" value={property.deposit} />
            <PriceRow label="Maintenance" value={1500} />
            {property.foodIncluded && <PriceRow label="Food (included)" value={0} free />}
            <View style={styles.priceDivider} />
            <View style={styles.priceTotal}>
              <Text style={styles.priceTotalLabel}>Total move-in cost</Text>
              <Text style={styles.priceTotalValue}>₹{totalMove.toLocaleString('en-IN')}</Text>
            </View>
          </View>
        </View>

        {/* Amenities */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Amenities</Text>
          <View style={styles.amenGrid}>
            {property.amenities.map(a => (
              <View key={a} style={styles.amenItem}>
                <View style={styles.amenIcon}>
                  <Ionicons name={amenIcon(a)} size={16} color="#4F46E5" />
                </View>
                <Text style={styles.amenText}>{a}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About this place</Text>
          <Text style={styles.desc}>{property.description}</Text>
          <View style={styles.detailGrid}>
            <DetailRow label="Available from" value={new Date(property.availableFrom).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })} />
            <DetailRow label="Occupancy" value={property.occupancy} />
            <DetailRow label="Safety score" value={`${property.safetyScore}/100`} color="#10B981" />
            <DetailRow label="Trust score" value={`${property.trustScore}/100`} color="#10B981" />
          </View>
        </View>

        {/* Owner */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hosted by</Text>
          <View style={styles.ownerCard}>
            <Image source={{ uri: property.owner.avatar }} style={styles.ownerAvatar} />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Text style={styles.ownerName}>{property.owner.name}</Text>
                {property.owner.verified && <Ionicons name="shield-checkmark" size={14} color="#10B981" />}
              </View>
              <Text style={styles.ownerMeta}>{property.owner.properties} properties • ⭐ {property.owner.rating}</Text>
            </View>
            <Pressable style={styles.ownerBtn}><Ionicons name="call" size={16} color="#4F46E5" /></Pressable>
          </View>
        </View>

        {/* Nearby */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nearby landmarks</Text>
          {property.nearby.map(n => (
            <View key={n.name} style={styles.nearbyRow}>
              <View style={styles.nearbyIcon}><Ionicons name="navigate" size={14} color="#4F46E5" /></View>
              <Text style={styles.nearbyName}>{n.name}</Text>
              <Text style={styles.nearbyDist}>{n.distance}</Text>
            </View>
          ))}
        </View>

        {/* Reviews */}
        <View style={styles.section}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Reviews</Text>
            <View style={styles.ratingPill}>
              <Ionicons name="star" size={12} color="#F59E0B" />
              <Text style={styles.ratingPillText}>{property.rating} • {property.reviews} reviews</Text>
            </View>
          </View>
          {REVIEWS.map(r => (
            <View key={r.id} style={styles.reviewCard}>
              <View style={styles.reviewTop}>
                <Image source={{ uri: r.avatar }} style={styles.reviewAvatar} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.reviewName}>{r.name}</Text>
                  <Text style={styles.reviewDate}>{r.date}</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 1 }}>
                  {[1, 2, 3, 4, 5].map(i => (
                    <Ionicons key={i} name={i <= r.rating ? 'star' : 'star-outline'} size={12} color="#F59E0B" />
                  ))}
                </View>
              </View>
              <Text style={styles.reviewText}>{r.text}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Bottom action bar */}
      <SafeAreaView edges={['bottom']} style={styles.bottomBar}>
        <View style={{ flex: 1 }}>
          <Text style={styles.bbPrice}>₹{property.price.toLocaleString('en-IN')}<Text style={styles.bbMo}>/mo</Text></Text>
          <Text style={styles.bbDeposit}>+ ₹{property.deposit.toLocaleString('en-IN')} deposit</Text>
        </View>
        <Pressable style={styles.bbSec} onPress={() => requireAuth(() => setShowVisit(true))}>
          <Ionicons name={user ? 'calendar-outline' : 'lock-closed-outline'} size={16} color="#4F46E5" />
          <Text style={styles.bbSecText}>Visit</Text>
        </Pressable>
        <Pressable style={styles.bbPri} onPress={() => requireAuth(() => setShowBook(true))}>
          {!user && <Ionicons name="lock-closed" size={14} color="#fff" style={{ marginRight: 4 }} />}
          <Text style={styles.bbPriText}>{!user ? 'Sign in to book' : property.instantBook ? 'Book Now' : 'Request Book'}</Text>
        </Pressable>
      </SafeAreaView>


      {/* Visit modal */}
      <Modal visible={showVisit} animationType="slide" transparent onRequestClose={() => setShowVisit(false)}>
        <Pressable style={styles.modalBg} onPress={() => setShowVisit(false)}>
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <View style={styles.sheetHandle} />
            <Text style={styles.modalTitle}>Schedule a visit</Text>
            <Text style={styles.modalSub}>Pick a convenient date</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 8 }}>
              {nextDays.map(d => (
                <Pressable
                  key={d.iso}
                  style={[styles.dayChip, selectedDate === d.iso && styles.dayChipActive]}
                  onPress={() => setSelectedDate(d.iso)}
                >
                  <Text style={[styles.dayName, selectedDate === d.iso && { color: '#fff' }]}>{d.day}</Text>
                  <Text style={[styles.dayDate, selectedDate === d.iso && { color: '#fff' }]}>{d.date}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <View style={styles.timeRow}>
              {['10 AM', '12 PM', '3 PM', '5 PM'].map(t => (
                <View key={t} style={styles.timeChip}><Text style={styles.timeText}>{t}</Text></View>
              ))}
            </View>
            <Pressable style={styles.confirmBtn} onPress={handleVisit}>
              <Text style={styles.confirmBtnText}>Confirm visit</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Book modal */}
      <Modal visible={showBook} animationType="slide" transparent onRequestClose={() => setShowBook(false)}>
        <Pressable style={styles.modalBg} onPress={() => setShowBook(false)}>
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <View style={styles.sheetHandle} />
            <Text style={styles.modalTitle}>{property.instantBook ? 'Confirm booking' : 'Request to book'}</Text>
            <Text style={styles.modalSub}>{property.title}</Text>
            <View style={[styles.priceBox, { marginTop: 12 }]}>
              <PriceRow label="Monthly rent" value={property.price} />
              <PriceRow label="Security deposit" value={property.deposit} />
              <PriceRow label="Platform fee" value={500} />
              <View style={styles.priceDivider} />
              <View style={styles.priceTotal}>
                <Text style={styles.priceTotalLabel}>Total</Text>
                <Text style={styles.priceTotalValue}>₹{(totalMove + 500).toLocaleString('en-IN')}</Text>
              </View>
            </View>
            <View style={styles.trustNote}>
              <Ionicons name="shield-checkmark" size={14} color="#10B981" />
              <Text style={styles.trustNoteText}>Protected by RentSmart escrow. Refund if mismatch.</Text>
            </View>
            <Pressable style={styles.confirmBtn} onPress={handleBook}>
              <Text style={styles.confirmBtnText}>{property.instantBook ? 'Pay & book now' : 'Send request'}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function MetaCard({ icon, label }: { icon: any; label: string }) {
  return (
    <View style={styles.metaCard}>
      <Ionicons name={icon} size={16} color="#4F46E5" />
      <Text style={styles.metaCardText}>{label}</Text>
    </View>
  );
}

function PriceRow({ label, value, free }: { label: string; value: number; free?: boolean }) {
  return (
    <View style={styles.priceRow}>
      <Text style={styles.priceLabel}>{label}</Text>
      <Text style={[styles.priceValue, free && { color: '#10B981' }]}>{free ? 'Free' : `₹${value.toLocaleString('en-IN')}`}</Text>
    </View>
  );
}

function DetailRow({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={[styles.detailValue, color && { color, fontWeight: '700' }]}>{value}</Text>
    </View>
  );
}

function amenIcon(name: string): any {
  const m: Record<string, string> = {
    'WiFi': 'wifi', 'AC': 'snow', 'Food': 'restaurant', 'Laundry': 'shirt',
    'Housekeeping': 'sparkles', 'CCTV': 'videocam', 'Power Backup': 'flash', 'Hot Water': 'water',
    'Parking': 'car', 'Gym': 'barbell', 'Pool': 'water', 'Lift': 'arrow-up-circle',
    'Security': 'shield', 'Gaming Room': 'game-controller', 'Coworking': 'desktop',
    'Events': 'calendar', 'Garden': 'leaf', 'Modular Kitchen': 'restaurant',
    'Servant Quarter': 'home', 'Study Room': 'book', 'Concierge': 'people',
    'Spa': 'flower', 'Valet': 'car-sport', 'Gaming': 'game-controller', 'Park': 'leaf',
  };
  return m[name] || 'checkmark-circle';
}

const styles = StyleSheet.create({
  galleryWrap: { position: 'relative', backgroundColor: '#E5E7EB' },
  galleryImg: { width: W, height: 320 },
  galleryTop: { position: 'absolute', top: 0, left: 0, right: 0 },
  galleryTopRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 14, paddingTop: 8 },
  iconBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.95)', alignItems: 'center', justifyContent: 'center' },
  imgCounter: { position: 'absolute', bottom: 14, right: 14, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(0,0,0,0.65)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  imgCounterText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  galleryActions: { position: 'absolute', bottom: 14, left: 14, flexDirection: 'row', gap: 6 },
  gAct: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(0,0,0,0.65)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  gActText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  section: { paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 6, borderBottomColor: '#F9FAFB' },
  badgesRow: { flexDirection: 'row', gap: 6, marginBottom: 10, flexWrap: 'wrap' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  title: { fontSize: 20, fontWeight: '800', color: '#111827', marginBottom: 6 },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 14 },
  locText: { fontSize: 13, color: '#6B7280' },
  metaCards: { flexDirection: 'row', gap: 8 },
  metaCard: { flex: 1, alignItems: 'center', gap: 4, backgroundColor: '#F9FAFB', paddingVertical: 10, borderRadius: 10 },
  metaCardText: { fontSize: 11, fontWeight: '700', color: '#374151' },
  aiBox: { marginHorizontal: 16, marginVertical: 14, padding: 14, backgroundColor: '#EEF2FF', borderRadius: 14, borderWidth: 1, borderColor: '#E0E7FF' },
  aiHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  aiTitle: { fontSize: 13, fontWeight: '800', color: '#4F46E5' },
  aiText: { fontSize: 13, color: '#374151', lineHeight: 19 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#111827', marginBottom: 12 },
  priceBox: { backgroundColor: '#F9FAFB', borderRadius: 12, padding: 14 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  priceLabel: { fontSize: 13, color: '#374151' },
  priceValue: { fontSize: 13, fontWeight: '700', color: '#111827' },
  priceDivider: { height: 1, backgroundColor: '#E5E7EB', marginVertical: 6 },
  priceTotal: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4 },
  priceTotalLabel: { fontSize: 14, fontWeight: '700', color: '#111827' },
  priceTotalValue: { fontSize: 18, fontWeight: '800', color: '#4F46E5' },
  amenGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  amenItem: { flexDirection: 'row', alignItems: 'center', gap: 6, width: '47%', paddingVertical: 4 },
  amenIcon: { width: 30, height: 30, borderRadius: 8, backgroundColor: '#EEF2FF', alignItems: 'center', justifyContent: 'center' },
  amenText: { fontSize: 13, color: '#374151' },
  desc: { fontSize: 13, color: '#374151', lineHeight: 20, marginBottom: 14 },
  detailGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  detailRow: { width: '50%', marginBottom: 10 },
  detailLabel: { fontSize: 11, color: '#6B7280', fontWeight: '600' },
  detailValue: { fontSize: 13, color: '#111827', fontWeight: '700', marginTop: 2 },
  ownerCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, backgroundColor: '#F9FAFB', borderRadius: 12 },
  ownerAvatar: { width: 50, height: 50, borderRadius: 25 },
  ownerName: { fontSize: 15, fontWeight: '800', color: '#111827' },
  ownerMeta: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  ownerBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#EEF2FF', alignItems: 'center', justifyContent: 'center' },
  nearbyRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  nearbyIcon: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#EEF2FF', alignItems: 'center', justifyContent: 'center' },
  nearbyName: { flex: 1, fontSize: 13, color: '#111827' },
  nearbyDist: { fontSize: 12, color: '#6B7280', fontWeight: '600' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  ratingPill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FEF3C7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  ratingPillText: { fontSize: 11, fontWeight: '700', color: '#92400E' },
  reviewCard: { padding: 12, backgroundColor: '#F9FAFB', borderRadius: 12, marginBottom: 10 },
  reviewTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  reviewAvatar: { width: 36, height: 36, borderRadius: 18 },
  reviewName: { fontSize: 13, fontWeight: '700', color: '#111827' },
  reviewDate: { fontSize: 11, color: '#6B7280' },
  reviewText: { fontSize: 13, color: '#374151', lineHeight: 19 },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', paddingHorizontal: 14, paddingVertical: 12, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  bbPrice: { fontSize: 17, fontWeight: '800', color: '#111827' },
  bbMo: { fontSize: 12, color: '#6B7280', fontWeight: '500' },
  bbDeposit: { fontSize: 10, color: '#6B7280', marginTop: 1 },
  bbSec: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 14, paddingVertical: 11, borderRadius: 10, borderWidth: 1.5, borderColor: '#4F46E5' },
  bbSecText: { color: '#4F46E5', fontSize: 13, fontWeight: '800' },
  bbPri: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#4F46E5', paddingHorizontal: 18, paddingVertical: 12, borderRadius: 10 },

  bbPriText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingTop: 8, paddingBottom: 30 },
  sheetHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: '#E5E7EB', alignSelf: 'center', marginBottom: 14 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#111827' },
  modalSub: { fontSize: 13, color: '#6B7280', marginTop: 3 },
  dayChip: { width: 60, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: '#E5E7EB', alignItems: 'center' },
  dayChipActive: { backgroundColor: '#4F46E5', borderColor: '#4F46E5' },
  dayName: { fontSize: 11, color: '#6B7280', fontWeight: '600' },
  dayDate: { fontSize: 16, fontWeight: '800', color: '#111827', marginTop: 2 },
  timeRow: { flexDirection: 'row', gap: 8, marginTop: 12, marginBottom: 8 },
  timeChip: { flex: 1, paddingVertical: 9, borderRadius: 10, backgroundColor: '#F3F4F6', alignItems: 'center' },
  timeText: { fontSize: 12, fontWeight: '700', color: '#374151' },
  confirmBtn: { backgroundColor: '#4F46E5', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 14 },
  confirmBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  trustNote: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#D1FAE5', padding: 10, borderRadius: 10, marginTop: 10 },
  trustNoteText: { fontSize: 12, color: '#047857', flex: 1, fontWeight: '600' },
});
