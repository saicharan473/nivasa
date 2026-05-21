import React from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Property } from '../data/properties';
import { useApp } from '../context/AppContext';

export function PropertyCard({ property, horizontal = false }: { property: Property; horizontal?: boolean }) {
  const { isSaved, toggleSaved } = useApp();
  const saved = isSaved(property.id);

  return (
    <Pressable
      onPress={() => router.push(`/property/${property.id}`)}
      style={[styles.card, horizontal ? styles.cardH : styles.cardV]}
    >
      <View style={styles.imageWrap}>
        <Image source={{ uri: property.images[0] }} style={styles.image} />
        {property.verified && (
          <View style={styles.verifiedBadge}>
            <Ionicons name="shield-checkmark" size={11} color="#fff" />
            <Text style={styles.verifiedText}>Verified</Text>
          </View>
        )}
        {property.instantBook && (
          <View style={styles.instantBadge}>
            <Ionicons name="flash" size={11} color="#fff" />
            <Text style={styles.verifiedText}>Instant</Text>
          </View>
        )}
        <Pressable
          onPress={(e) => { e.stopPropagation?.(); toggleSaved(property.id); }}
          style={styles.heartBtn}
          hitSlop={10}
        >
          <Ionicons name={saved ? 'heart' : 'heart-outline'} size={20} color={saved ? '#EF4444' : '#fff'} />
        </Pressable>
      </View>
      <View style={styles.body}>
        <View style={styles.rowBetween}>
          <View style={styles.typeChip}>
            <Text style={styles.typeText}>{property.type}</Text>
          </View>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={12} color="#F59E0B" />
            <Text style={styles.ratingText}>{property.rating}</Text>
            <Text style={styles.reviewText}>({property.reviews})</Text>
          </View>
        </View>
        <Text numberOfLines={1} style={styles.title}>{property.title}</Text>
        <View style={styles.locRow}>
          <Ionicons name="location-outline" size={12} color="#6B7280" />
          <Text numberOfLines={1} style={styles.locText}>{property.location}</Text>
        </View>
        <View style={styles.metaRow}>
          {property.bedrooms > 0 && (
            <View style={styles.metaItem}><Ionicons name="bed-outline" size={12} color="#6B7280" /><Text style={styles.metaText}>{property.bedrooms} BHK</Text></View>
          )}
          <View style={styles.metaItem}><Ionicons name="resize-outline" size={12} color="#6B7280" /><Text style={styles.metaText}>{property.sqft} sqft</Text></View>
          {property.furnishing === 'Fully Furnished' && (
            <View style={styles.metaItem}><Ionicons name="cube-outline" size={12} color="#6B7280" /><Text style={styles.metaText}>Furnished</Text></View>
          )}
        </View>
        <View style={styles.priceRow}>
          <Text style={styles.price}>₹{property.price.toLocaleString('en-IN')}</Text>
          <Text style={styles.permo}>/mo</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#F3F4F6' },
  cardV: { width: '100%', marginBottom: 14 },
  cardH: { width: 260, marginRight: 12 },
  imageWrap: { position: 'relative' },
  image: { width: '100%', height: 170, backgroundColor: '#E5E7EB' },
  verifiedBadge: { position: 'absolute', top: 10, left: 10, flexDirection: 'row', alignItems: 'center', backgroundColor: '#10B981', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, gap: 3 },
  instantBadge: { position: 'absolute', top: 10, left: 86, flexDirection: 'row', alignItems: 'center', backgroundColor: '#4F46E5', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, gap: 3 },
  verifiedText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  heartBtn: { position: 'absolute', top: 8, right: 8, width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center' },
  body: { padding: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  typeChip: { backgroundColor: '#EEF2FF', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  typeText: { fontSize: 11, color: '#4F46E5', fontWeight: '700' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { fontSize: 12, fontWeight: '700', color: '#111827' },
  reviewText: { fontSize: 11, color: '#6B7280' },
  title: { fontSize: 14, fontWeight: '700', color: '#111827', marginBottom: 4 },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 8 },
  locText: { fontSize: 12, color: '#6B7280', flex: 1 },
  metaRow: { flexDirection: 'row', gap: 10, marginBottom: 8, flexWrap: 'wrap' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  metaText: { fontSize: 11, color: '#6B7280' },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
  price: { fontSize: 18, fontWeight: '800', color: '#111827' },
  permo: { fontSize: 12, color: '#6B7280' },
});
