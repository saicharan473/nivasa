import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Image, TextInput, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { PROPERTIES, CATEGORIES, TRENDING_AREAS, AI_INSIGHTS } from '../data/properties';
import { PropertyCard } from '../components/PropertyCard';
import { useApp } from '../context/AppContext';

export default function Home() {
  const { role } = useApp();
  const [query, setQuery] = useState('');
  const featured = PROPERTIES.filter(p => p.tags.includes('Trending') || p.tags.includes('Premium')).slice(0, 6);
  const verified = PROPERTIES.filter(p => p.verified).slice(0, 4);
  const recent = PROPERTIES.slice(-4);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <View style={styles.locRow}>
              <Ionicons name="location" size={14} color="#4F46E5" />
              <Text style={styles.locText}>Bengaluru, Karnataka</Text>
              <Ionicons name="chevron-down" size={14} color="#6B7280" />
            </View>
            <Text style={styles.greet}>Hi, find your perfect home</Text>
          </View>
          <Pressable style={styles.notifBtn} onPress={() => router.push('/messages')}>
            <Ionicons name="notifications-outline" size={22} color="#111827" />
            <View style={styles.notifDot} />
          </Pressable>
        </View>

        {/* Search bar */}
        <Pressable style={styles.searchBar} onPress={() => router.push('/search')}>
          <Ionicons name="search" size={18} color="#6B7280" />
          <Text style={styles.searchPlaceholder}>Try "2BHK near Koramangala under 25k"</Text>
          <View style={styles.aiTag}>
            <Ionicons name="sparkles" size={11} color="#fff" />
            <Text style={styles.aiTagText}>AI</Text>
          </View>
        </Pressable>

        {/* Role banner */}
        <View style={styles.roleBanner}>
          <View style={styles.roleIconBox}>
            <Ionicons name="person-circle" size={22} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.roleSmall}>Currently browsing as</Text>
            <Text style={styles.roleBig}>{role} Mode</Text>
          </View>
          <Pressable style={styles.switchBtn} onPress={() => router.push('/profile')}>
            <Text style={styles.switchText}>Switch</Text>
          </Pressable>
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Browse by category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>
            {CATEGORIES.map(c => (
              <Pressable key={c.id} style={styles.catCard} onPress={() => router.push('/search')}>
                <View style={[styles.catIcon, { backgroundColor: c.color + '15' }]}>
                  <Ionicons name={c.icon as any} size={22} color={c.color} />
                </View>
                <Text style={styles.catName}>{c.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* AI Insights */}
        <View style={styles.section}>
          <View style={styles.rowBetween}>
            <View style={styles.titleRow}>
              <Ionicons name="sparkles" size={16} color="#4F46E5" />
              <Text style={styles.sectionTitle}>AI Insights for you</Text>
            </View>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>
            {AI_INSIGHTS.map((ai, i) => (
              <Pressable key={i} style={styles.aiCard} onPress={() => router.push('/search')}>
                <View style={[styles.aiCardIcon, { backgroundColor: ai.color + '20' }]}>
                  <Ionicons name={ai.icon as any} size={20} color={ai.color} />
                </View>
                <Text style={styles.aiCardTitle}>{ai.title}</Text>
                <Text style={styles.aiCardSub} numberOfLines={2}>{ai.subtitle}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Featured */}
        <View style={styles.section}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Featured properties</Text>
            <Pressable onPress={() => router.push('/search')}>
              <Text style={styles.seeAll}>See all</Text>
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }}>
            {featured.map(p => <PropertyCard key={p.id} property={p} horizontal />)}
          </ScrollView>
        </View>

        {/* Trending Areas */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { paddingHorizontal: 16 }]}>Trending areas</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>
            {TRENDING_AREAS.map(a => (
              <Pressable key={a.name} style={styles.areaCard} onPress={() => router.push('/search')}>
                <Image source={{ uri: a.image }} style={styles.areaImg} />
                <View style={styles.areaOverlay} />
                <View style={styles.areaText}>
                  <Text style={styles.areaName}>{a.name}</Text>
                  <Text style={styles.areaCount}>{a.listings} listings</Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Verified */}
        <View style={styles.section}>
          <View style={styles.rowBetween}>
            <View style={styles.titleRow}>
              <Ionicons name="shield-checkmark" size={16} color="#10B981" />
              <Text style={styles.sectionTitle}>Verified properties</Text>
            </View>
            <Pressable onPress={() => router.push('/search')}>
              <Text style={styles.seeAll}>See all</Text>
            </Pressable>
          </View>
          <View style={{ paddingHorizontal: 16 }}>
            {verified.map(p => <PropertyCard key={p.id} property={p} />)}
          </View>
        </View>

        {/* Recently added */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { paddingHorizontal: 16 }]}>Recently added</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }}>
            {recent.map(p => <PropertyCard key={p.id} property={p} horizontal />)}
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  locText: { fontSize: 12, color: '#6B7280', fontWeight: '600' },
  greet: { fontSize: 22, fontWeight: '800', color: '#111827' },
  notifBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center' },
  notifDot: { position: 'absolute', top: 10, right: 12, width: 8, height: 8, borderRadius: 4, backgroundColor: '#EF4444' },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 16, marginBottom: 14, backgroundColor: '#F9FAFB', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 13, borderWidth: 1, borderColor: '#F3F4F6' },
  searchPlaceholder: { color: '#9CA3AF', fontSize: 13, flex: 1 },
  aiTag: { flexDirection: 'row', alignItems: 'center', gap: 2, backgroundColor: '#4F46E5', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  aiTagText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  roleBanner: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 16, marginBottom: 16, backgroundColor: '#4F46E5', borderRadius: 14, padding: 14 },
  roleIconBox: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  roleSmall: { color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '600' },
  roleBig: { color: '#fff', fontSize: 15, fontWeight: '800' },
  switchBtn: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8 },
  switchText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  section: { marginBottom: 18 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: '#111827', marginBottom: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginBottom: 12 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  seeAll: { color: '#4F46E5', fontSize: 13, fontWeight: '700' },
  catCard: { alignItems: 'center', width: 72 },
  catIcon: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  catName: { fontSize: 11, fontWeight: '600', color: '#374151' },
  aiCard: { width: 200, padding: 14, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1, borderColor: '#F3F4F6' },
  aiCardIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  aiCardTitle: { fontSize: 14, fontWeight: '800', color: '#111827', marginBottom: 3 },
  aiCardSub: { fontSize: 11, color: '#6B7280', lineHeight: 16 },
  areaCard: { width: 150, height: 110, borderRadius: 14, overflow: 'hidden', position: 'relative' },
  areaImg: { width: '100%', height: '100%', backgroundColor: '#E5E7EB' },
  areaOverlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.35)' },
  areaText: { position: 'absolute', bottom: 10, left: 10 },
  areaName: { color: '#fff', fontSize: 15, fontWeight: '800' },
  areaCount: { color: 'rgba(255,255,255,0.9)', fontSize: 11, fontWeight: '600' },
});
