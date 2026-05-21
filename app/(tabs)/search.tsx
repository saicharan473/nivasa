import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, StyleSheet, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { PROPERTIES, Property } from '../data/properties';
import { PropertyCard } from '../components/PropertyCard';
import { useApp } from '../context/AppContext';

const PROPERTY_TYPES = ['All', 'PG', 'Apartment', 'Co-living', 'Villa', 'Studio', 'Shared Room'];
const GENDERS = ['Any', 'Male', 'Female'];
const FURNISHING = ['Any', 'Fully Furnished', 'Semi Furnished', 'Unfurnished'];
const SORT_OPTIONS = ['Recommended', 'Price: Low to High', 'Price: High to Low', 'Newest', 'Top Rated'];

export default function Search() {
  const { recentSearches, addRecentSearch } = useApp();
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showSort, setShowSort] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  const [type, setType] = useState('All');
  const [gender, setGender] = useState('Any');
  const [furnishing, setFurnishing] = useState('Any');
  const [maxPrice, setMaxPrice] = useState(100000);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [instantOnly, setInstantOnly] = useState(false);
  const [petFriendly, setPetFriendly] = useState(false);
  const [foodIncluded, setFoodIncluded] = useState(false);
  const [acOnly, setAcOnly] = useState(false);
  const [wifi, setWifi] = useState(false);
  const [parking, setParking] = useState(false);
  const [sort, setSort] = useState('Recommended');

  const filtered = useMemo(() => {
    let list = PROPERTIES.filter(p => {
      if (query) {
        const q = query.toLowerCase();
        const match = p.title.toLowerCase().includes(q) || p.location.toLowerCase().includes(q) || p.area.toLowerCase().includes(q) || p.type.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (type !== 'All' && p.type !== type) return false;
      if (gender !== 'Any' && p.gender !== 'Any' && p.gender !== gender) return false;
      if (furnishing !== 'Any' && p.furnishing !== furnishing) return false;
      if (p.price > maxPrice) return false;
      if (verifiedOnly && !p.verified) return false;
      if (instantOnly && !p.instantBook) return false;
      if (petFriendly && !p.petFriendly) return false;
      if (foodIncluded && !p.foodIncluded) return false;
      if (acOnly && !p.ac) return false;
      if (wifi && !p.wifi) return false;
      if (parking && !p.parking) return false;
      return true;
    });
    if (sort === 'Price: Low to High') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'Price: High to Low') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'Top Rated') list = [...list].sort((a, b) => b.rating - a.rating);
    if (sort === 'Newest') list = [...list].reverse();
    return list;
  }, [query, type, gender, furnishing, maxPrice, verifiedOnly, instantOnly, petFriendly, foodIncluded, acOnly, wifi, parking, sort]);

  const activeFilters = [
    type !== 'All' && type,
    gender !== 'Any' && gender,
    furnishing !== 'Any' && furnishing,
    verifiedOnly && 'Verified',
    instantOnly && 'Instant',
    petFriendly && 'Pet Friendly',
    foodIncluded && 'Food',
    maxPrice < 100000 && `Under ₹${maxPrice}`,
  ].filter(Boolean) as string[];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top']}>
      {/* Search bar */}
      <View style={styles.searchHeader}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color="#6B7280" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => addRecentSearch(query)}
            placeholder='AI search: "2BHK Koramangala 25k"'
            placeholderTextColor="#9CA3AF"
            style={styles.searchInput}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color="#9CA3AF" />
            </Pressable>
          )}
        </View>
        <Pressable style={styles.iconBtn} onPress={() => setShowFilters(true)}>
          <Ionicons name="options-outline" size={20} color="#111827" />
          {activeFilters.length > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{activeFilters.length}</Text></View>}
        </Pressable>
      </View>

      {/* Quick filter chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow} style={{ flexGrow: 0 }}>
        <Pressable style={[styles.chip, verifiedOnly && styles.chipActive]} onPress={() => setVerifiedOnly(v => !v)}>
          <Ionicons name="shield-checkmark" size={13} color={verifiedOnly ? '#fff' : '#10B981'} />
          <Text style={[styles.chipText, verifiedOnly && styles.chipTextActive]}>Verified</Text>
        </Pressable>
        <Pressable style={[styles.chip, instantOnly && styles.chipActive]} onPress={() => setInstantOnly(v => !v)}>
          <Ionicons name="flash" size={13} color={instantOnly ? '#fff' : '#4F46E5'} />
          <Text style={[styles.chipText, instantOnly && styles.chipTextActive]}>Instant Book</Text>
        </Pressable>
        {PROPERTY_TYPES.slice(1).map(t => (
          <Pressable key={t} style={[styles.chip, type === t && styles.chipActive]} onPress={() => setType(type === t ? 'All' : t)}>
            <Text style={[styles.chipText, type === t && styles.chipTextActive]}>{t}</Text>
          </Pressable>
        ))}
        <Pressable style={[styles.chip, petFriendly && styles.chipActive]} onPress={() => setPetFriendly(v => !v)}>
          <Text style={[styles.chipText, petFriendly && styles.chipTextActive]}>Pet Friendly</Text>
        </Pressable>
        <Pressable style={[styles.chip, foodIncluded && styles.chipActive]} onPress={() => setFoodIncluded(v => !v)}>
          <Text style={[styles.chipText, foodIncluded && styles.chipTextActive]}>Food</Text>
        </Pressable>
      </ScrollView>

      {/* Results header */}
      <View style={styles.resultsHeader}>
        <Text style={styles.resultCount}><Text style={{ fontWeight: '800' }}>{filtered.length}</Text> properties found</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable style={styles.sortBtn} onPress={() => setShowSort(true)}>
            <Ionicons name="swap-vertical" size={14} color="#4F46E5" />
            <Text style={styles.sortText}>{sort}</Text>
          </Pressable>
          <Pressable style={styles.toggleBtn} onPress={() => setViewMode(viewMode === 'list' ? 'map' : 'list')}>
            <Ionicons name={viewMode === 'list' ? 'map-outline' : 'list-outline'} size={16} color="#111827" />
          </Pressable>
        </View>
      </View>

      {viewMode === 'list' ? (
        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
          {query.length === 0 && recentSearches.length > 0 && (
            <View style={{ marginBottom: 12 }}>
              <Text style={styles.recentTitle}>Recent searches</Text>
              {recentSearches.slice(0, 4).map((r, i) => (
                <Pressable key={i} style={styles.recentItem} onPress={() => setQuery(r)}>
                  <Ionicons name="time-outline" size={16} color="#6B7280" />
                  <Text style={styles.recentText}>{r}</Text>
                  <Ionicons name="arrow-up-outline" size={14} color="#9CA3AF" style={{ transform: [{ rotate: '45deg' }] }} />
                </Pressable>
              ))}
            </View>
          )}
          {filtered.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="search-outline" size={48} color="#D1D5DB" />
              <Text style={styles.emptyTitle}>No properties found</Text>
              <Text style={styles.emptySub}>Try adjusting your filters or search query</Text>
            </View>
          ) : (
            filtered.map(p => <PropertyCard key={p.id} property={p} />)
          )}
        </ScrollView>
      ) : (
        <MapView properties={filtered} />
      )}

      {/* Filters modal */}
      <FiltersModal
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        state={{ type, setType, gender, setGender, furnishing, setFurnishing, maxPrice, setMaxPrice, verifiedOnly, setVerifiedOnly, instantOnly, setInstantOnly, petFriendly, setPetFriendly, foodIncluded, setFoodIncluded, acOnly, setAcOnly, wifi, setWifi, parking, setParking }}
      />

      {/* Sort modal */}
      <Modal visible={showSort} transparent animationType="fade" onRequestClose={() => setShowSort(false)}>
        <Pressable style={styles.modalBg} onPress={() => setShowSort(false)}>
          <View style={styles.sortSheet}>
            <Text style={styles.sortTitle}>Sort by</Text>
            {SORT_OPTIONS.map(o => (
              <Pressable key={o} style={styles.sortRow} onPress={() => { setSort(o); setShowSort(false); }}>
                <Text style={[styles.sortRowText, sort === o && { color: '#4F46E5', fontWeight: '700' }]}>{o}</Text>
                {sort === o && <Ionicons name="checkmark" size={18} color="#4F46E5" />}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

function MapView({ properties }: { properties: Property[] }) {
  return (
    <View style={styles.mapView}>
      <View style={styles.mapPlaceholder}>
        <Ionicons name="map" size={48} color="#9CA3AF" />
        <Text style={styles.mapTitle}>Map View</Text>
        <Text style={styles.mapSub}>{properties.length} properties pinned</Text>
        <View style={styles.pinsRow}>
          {properties.slice(0, 8).map(p => (
            <View key={p.id} style={styles.pin}>
              <Text style={styles.pinText}>₹{(p.price / 1000).toFixed(0)}k</Text>
            </View>
          ))}
        </View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12 }} style={styles.mapCards}>
        {properties.slice(0, 6).map(p => <PropertyCard key={p.id} property={p} horizontal />)}
      </ScrollView>
    </View>
  );
}

function FiltersModal({ visible, onClose, state }: any) {
  const priceOptions = [10000, 20000, 30000, 50000, 100000];
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} presentationStyle="pageSheet">
      <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
        <View style={styles.modalHeader}>
          <Pressable onPress={onClose}><Ionicons name="close" size={24} color="#111827" /></Pressable>
          <Text style={styles.modalTitle}>Filters</Text>
          <Pressable onPress={() => {
            state.setType('All'); state.setGender('Any'); state.setFurnishing('Any');
            state.setMaxPrice(100000); state.setVerifiedOnly(false); state.setInstantOnly(false);
            state.setPetFriendly(false); state.setFoodIncluded(false); state.setAcOnly(false);
            state.setWifi(false); state.setParking(false);
          }}>
            <Text style={styles.clearText}>Clear all</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
          <FilterGroup label="Property type" options={PROPERTY_TYPES} value={state.type} onChange={state.setType} />
          <FilterGroup label="Gender" options={GENDERS} value={state.gender} onChange={state.setGender} />
          <FilterGroup label="Furnishing" options={FURNISHING} value={state.furnishing} onChange={state.setFurnishing} />
          <Text style={styles.fLabel}>Max budget</Text>
          <View style={styles.priceRow}>
            {priceOptions.map(p => (
              <Pressable key={p} style={[styles.priceChip, state.maxPrice === p && styles.priceChipActive]} onPress={() => state.setMaxPrice(p)}>
                <Text style={[styles.priceChipText, state.maxPrice === p && { color: '#fff' }]}>₹{p / 1000}k</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.fLabel}>Amenities & preferences</Text>
          {[
            { l: 'Verified only', v: state.verifiedOnly, s: state.setVerifiedOnly, i: 'shield-checkmark' },
            { l: 'Instant book', v: state.instantOnly, s: state.setInstantOnly, i: 'flash' },
            { l: 'Pet friendly', v: state.petFriendly, s: state.setPetFriendly, i: 'paw' },
            { l: 'Food included', v: state.foodIncluded, s: state.setFoodIncluded, i: 'restaurant' },
            { l: 'AC', v: state.acOnly, s: state.setAcOnly, i: 'snow' },
            { l: 'WiFi', v: state.wifi, s: state.setWifi, i: 'wifi' },
            { l: 'Parking', v: state.parking, s: state.setParking, i: 'car' },
          ].map((t, i) => (
            <Pressable key={i} style={styles.toggleRow} onPress={() => t.s((x: boolean) => !x)}>
              <View style={styles.toggleLeft}>
                <Ionicons name={t.i as any} size={18} color="#4F46E5" />
                <Text style={styles.toggleLabel}>{t.l}</Text>
              </View>
              <View style={[styles.toggle, t.v && styles.toggleOn]}>
                <View style={[styles.toggleKnob, t.v && styles.toggleKnobOn]} />
              </View>
            </Pressable>
          ))}
        </ScrollView>
        <View style={styles.applyBar}>
          <Pressable style={styles.applyBtn} onPress={onClose}>
            <Text style={styles.applyText}>Apply filters</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

function FilterGroup({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <View style={{ marginBottom: 6 }}>
      <Text style={styles.fLabel}>{label}</Text>
      <View style={styles.optRow}>
        {options.map(o => (
          <Pressable key={o} style={[styles.opt, value === o && styles.optActive]} onPress={() => onChange(o)}>
            <Text style={[styles.optText, value === o && { color: '#fff' }]}>{o}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  searchHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10 },
  searchBar: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#F9FAFB', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, borderWidth: 1, borderColor: '#F3F4F6' },
  searchInput: { flex: 1, fontSize: 14, color: '#111827' },
  iconBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#F3F4F6' },
  badge: { position: 'absolute', top: -4, right: -4, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: '#EF4444', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  chipsRow: { paddingHorizontal: 16, gap: 8, paddingBottom: 12 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#fff', borderWidth: 1, borderColor: '#E5E7EB', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20 },
  chipActive: { backgroundColor: '#4F46E5', borderColor: '#4F46E5' },
  chipText: { fontSize: 12, color: '#374151', fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  resultsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#F3F4F6', backgroundColor: '#fff' },
  resultCount: { fontSize: 13, color: '#374151' },
  sortBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#EEF2FF', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  sortText: { fontSize: 12, fontWeight: '700', color: '#4F46E5' },
  toggleBtn: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F3F4F6' },
  recentTitle: { fontSize: 13, fontWeight: '700', color: '#6B7280', marginTop: 12, marginBottom: 8 },
  recentItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  recentText: { flex: 1, fontSize: 14, color: '#111827' },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: '#111827', marginTop: 12 },
  emptySub: { fontSize: 13, color: '#6B7280', marginTop: 4 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sortSheet: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: 34 },
  sortTitle: { fontSize: 17, fontWeight: '800', color: '#111827', marginBottom: 12 },
  sortRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  sortRowText: { fontSize: 14, color: '#374151' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  modalTitle: { fontSize: 17, fontWeight: '800', color: '#111827' },
  clearText: { fontSize: 13, color: '#EF4444', fontWeight: '700' },
  fLabel: { fontSize: 14, fontWeight: '700', color: '#111827', marginTop: 14, marginBottom: 10 },
  optRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opt: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, backgroundColor: '#F3F4F6' },
  optActive: { backgroundColor: '#4F46E5' },
  optText: { fontSize: 13, color: '#374151', fontWeight: '600' },
  priceRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  priceChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, backgroundColor: '#F3F4F6' },
  priceChipActive: { backgroundColor: '#4F46E5' },
  priceChipText: { fontSize: 13, color: '#374151', fontWeight: '600' },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  toggleLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  toggleLabel: { fontSize: 14, color: '#111827', fontWeight: '500' },
  toggle: { width: 44, height: 26, borderRadius: 13, backgroundColor: '#E5E7EB', padding: 3 },
  toggleOn: { backgroundColor: '#4F46E5' },
  toggleKnob: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#fff' },
  toggleKnobOn: { transform: [{ translateX: 18 }] },
  applyBar: { padding: 16, borderTopWidth: 1, borderTopColor: '#F3F4F6', backgroundColor: '#fff' },
  applyBtn: { backgroundColor: '#4F46E5', paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  applyText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  mapView: { flex: 1, backgroundColor: '#F9FAFB' },
  mapPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  mapTitle: { fontSize: 17, fontWeight: '800', color: '#111827', marginTop: 10 },
  mapSub: { fontSize: 13, color: '#6B7280', marginTop: 4 },
  pinsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 16, maxWidth: 280 },
  pin: { backgroundColor: '#4F46E5', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14 },
  pinText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  mapCards: { maxHeight: 280, flexGrow: 0 },
});
