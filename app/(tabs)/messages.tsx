import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Image, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

type Chat = {
  id: string;
  name: string;
  avatar: string;
  property: string;
  lastMsg: string;
  time: string;
  unread: number;
  online: boolean;
  verified: boolean;
};

const CHATS: Chat[] = [
  { id: 'c1', name: 'Priya Sharma', avatar: 'https://i.pravatar.cc/150?img=47', property: 'Luxe PG Koramangala', lastMsg: 'Sure, you can visit tomorrow at 5 PM. The address is...', time: '2m', unread: 2, online: true, verified: true },
  { id: 'c2', name: 'Rajesh Kumar', avatar: 'https://i.pravatar.cc/150?img=12', property: '2BHK HSR Layout', lastMsg: 'The maintenance is included in the rent', time: '1h', unread: 0, online: false, verified: true },
  { id: 'c3', name: 'Zolo Stays', avatar: 'https://i.pravatar.cc/150?img=33', property: 'Whitefield Co-living', lastMsg: 'Welcome to Zolo! Your booking is confirmed.', time: '3h', unread: 1, online: true, verified: true },
  { id: 'c4', name: 'Ananya Reddy', avatar: 'https://i.pravatar.cc/150?img=23', property: 'Sarjapur Villa', lastMsg: 'Yes, the property is pet-friendly', time: '1d', unread: 0, online: false, verified: true },
  { id: 'c5', name: 'Vikram Singh', avatar: 'https://i.pravatar.cc/150?img=15', property: 'Indiranagar Studio', lastMsg: 'You: Thanks! I will get back soon', time: '2d', unread: 0, online: true, verified: true },
  { id: 'c6', name: 'Stayqo Living', avatar: 'https://i.pravatar.cc/150?img=11', property: 'MG Road 1BHK', lastMsg: 'Documents received. Verification in progress.', time: '3d', unread: 0, online: false, verified: true },
];

export default function Messages() {
  const { user, setShowAuthModal } = useApp();
  const [activeChat, setActiveChat] = useState<Chat | null>(null);
  const [query, setQuery] = useState('');
  const filtered = CHATS.filter(c => c.name.toLowerCase().includes(query.toLowerCase()) || c.property.toLowerCase().includes(query.toLowerCase()));

  if (!user) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Messages</Text>
        </View>
        <View style={styles.gateWrap}>
          <View style={styles.gateIcon}><Ionicons name="chatbubbles" size={48} color="#4F46E5" /></View>
          <Text style={styles.gateTitle}>Sign in to chat</Text>
          <Text style={styles.gateSub}>Connect with verified owners, ask questions, and book visits — all in one place.</Text>
          <Pressable style={styles.gateBtn} onPress={() => setShowAuthModal(true)}>
            <Ionicons name="lock-open" size={16} color="#fff" />
            <Text style={styles.gateBtnText}>Sign in to continue</Text>
          </Pressable>
          <View style={styles.gateBenefits}>
            <View style={styles.gateBenefit}><Ionicons name="shield-checkmark" size={14} color="#10B981" /><Text style={styles.gateBenefitText}>Verified owners only</Text></View>
            <View style={styles.gateBenefit}><Ionicons name="flash" size={14} color="#F59E0B" /><Text style={styles.gateBenefitText}>Instant replies</Text></View>
            <View style={styles.gateBenefit}><Ionicons name="sparkles" size={14} color="#4F46E5" /><Text style={styles.gateBenefitText}>AI assistant included</Text></View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (activeChat) return <ChatView chat={activeChat} onBack={() => setActiveChat(null)} />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Messages</Text>
        <Pressable style={styles.headerBtn}>
          <Ionicons name="create-outline" size={22} color="#111827" />
        </Pressable>
      </View>
      <View style={styles.searchBar}>
        <Ionicons name="search" size={16} color="#6B7280" />
        <TextInput value={query} onChangeText={setQuery} placeholder="Search messages" placeholderTextColor="#9CA3AF" style={styles.searchInput} />
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={styles.aiCard}>
          <View style={styles.aiIcon}><Ionicons name="sparkles" size={18} color="#4F46E5" /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.aiTitle}>AI Assistant</Text>
            <Text style={styles.aiSub}>Ask anything about properties, areas, or pricing</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
        </View>
        {filtered.map(c => (
          <Pressable key={c.id} style={styles.chatItem} onPress={() => setActiveChat(c)}>
            <View>
              <Image source={{ uri: c.avatar }} style={styles.avatar} />
              {c.online && <View style={styles.onlineDot} />}
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.chatTop}>
                <View style={styles.nameRow}>
                  <Text style={styles.chatName}>{c.name}</Text>
                  {c.verified && <Ionicons name="shield-checkmark" size={13} color="#10B981" />}
                </View>
                <Text style={styles.chatTime}>{c.time}</Text>
              </View>
              <Text style={styles.chatProperty} numberOfLines={1}>{c.property}</Text>
              <View style={styles.chatBottom}>
                <Text style={[styles.chatMsg, c.unread > 0 && { color: '#111827', fontWeight: '600' }]} numberOfLines={1}>{c.lastMsg}</Text>
                {c.unread > 0 && (
                  <View style={styles.unreadBadge}><Text style={styles.unreadText}>{c.unread}</Text></View>
                )}
              </View>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function ChatView({ chat, onBack }: { chat: Chat; onBack: () => void }) {
  const [text, setText] = useState('');
  const [messages, setMessages] = useState([
    { id: '1', from: 'them', text: 'Hi! Thanks for your interest in the property.', time: '10:30 AM' },
    { id: '2', from: 'me', text: 'Hi! Is it still available?', time: '10:32 AM' },
    { id: '3', from: 'them', text: 'Yes, it is available from June 1st.', time: '10:33 AM' },
    { id: '4', from: 'me', text: 'Can I schedule a visit?', time: '10:34 AM' },
    { id: '5', from: 'them', text: chat.lastMsg, time: '10:35 AM' },
  ]);

  const send = () => {
    if (!text.trim()) return;
    setMessages(m => [...m, { id: `${Date.now()}`, from: 'me', text, time: 'Now' }]);
    setText('');
    setTimeout(() => {
      setMessages(m => [...m, { id: `${Date.now()}r`, from: 'them', text: 'Got it! Let me check and get back to you.', time: 'Now' }]);
    }, 800);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top']}>
      <View style={styles.chatHeader}>
        <Pressable onPress={onBack}><Ionicons name="chevron-back" size={26} color="#111827" /></Pressable>
        <Image source={{ uri: chat.avatar }} style={styles.chatHeaderAvatar} />
        <View style={{ flex: 1 }}>
          <View style={styles.nameRow}>
            <Text style={styles.chatHeaderName}>{chat.name}</Text>
            {chat.verified && <Ionicons name="shield-checkmark" size={13} color="#10B981" />}
          </View>
          <Text style={styles.chatHeaderStatus}>{chat.online ? 'Online' : 'Last seen recently'}</Text>
        </View>
        <Pressable style={styles.callBtn}><Ionicons name="call" size={18} color="#4F46E5" /></Pressable>
      </View>
      <View style={styles.propBanner}>
        <Ionicons name="home" size={14} color="#4F46E5" />
        <Text style={styles.propBannerText}>{chat.property}</Text>
        <Pressable><Text style={styles.propBannerView}>View</Text></Pressable>
      </View>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 8 }}>
          {messages.map(m => (
            <View key={m.id} style={[styles.msg, m.from === 'me' ? styles.msgMe : styles.msgThem]}>
              <Text style={[styles.msgText, m.from === 'me' && { color: '#fff' }]}>{m.text}</Text>
              <Text style={[styles.msgTime, m.from === 'me' && { color: 'rgba(255,255,255,0.7)' }]}>{m.time}</Text>
            </View>
          ))}
        </ScrollView>
        <View style={styles.inputBar}>
          <Pressable style={styles.attachBtn}><Ionicons name="add" size={22} color="#6B7280" /></Pressable>
          <TextInput value={text} onChangeText={setText} placeholder="Type a message" placeholderTextColor="#9CA3AF" style={styles.input} multiline />
          <Pressable style={[styles.sendBtn, !text.trim() && { opacity: 0.4 }]} onPress={send} disabled={!text.trim()}>
            <Ionicons name="send" size={18} color="#fff" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10 },
  title: { fontSize: 26, fontWeight: '800', color: '#111827' },
  headerBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center' },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 16, backgroundColor: '#F9FAFB', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 9, marginBottom: 8 },
  searchInput: { flex: 1, fontSize: 13, color: '#111827' },
  aiCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, marginHorizontal: 16, marginVertical: 8, backgroundColor: '#EEF2FF', borderRadius: 12 },
  aiIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  aiTitle: { fontSize: 14, fontWeight: '800', color: '#111827' },
  aiSub: { fontSize: 11, color: '#6B7280', marginTop: 1 },
  chatItem: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#E5E7EB' },
  onlineDot: { position: 'absolute', bottom: 2, right: 2, width: 12, height: 12, borderRadius: 6, backgroundColor: '#10B981', borderWidth: 2, borderColor: '#fff' },
  chatTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  chatName: { fontSize: 15, fontWeight: '700', color: '#111827' },
  chatTime: { fontSize: 11, color: '#9CA3AF' },
  chatProperty: { fontSize: 11, color: '#4F46E5', fontWeight: '600', marginBottom: 3 },
  chatBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chatMsg: { flex: 1, fontSize: 13, color: '#6B7280', marginRight: 8 },
  unreadBadge: { minWidth: 20, height: 20, borderRadius: 10, backgroundColor: '#4F46E5', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  unreadText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  chatHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  chatHeaderAvatar: { width: 40, height: 40, borderRadius: 20 },
  chatHeaderName: { fontSize: 15, fontWeight: '800', color: '#111827' },
  chatHeaderStatus: { fontSize: 11, color: '#10B981', fontWeight: '600', marginTop: 1 },
  callBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#EEF2FF', alignItems: 'center', justifyContent: 'center' },
  propBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: '#F9FAFB', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  propBannerText: { flex: 1, fontSize: 12, color: '#374151', fontWeight: '600' },
  propBannerView: { fontSize: 12, fontWeight: '700', color: '#4F46E5' },
  msg: { maxWidth: '78%', padding: 10, borderRadius: 14, marginVertical: 2 },
  msgMe: { backgroundColor: '#4F46E5', alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  msgThem: { backgroundColor: '#F3F4F6', alignSelf: 'flex-start', borderBottomLeftRadius: 4 },
  msgText: { fontSize: 14, color: '#111827', lineHeight: 19 },
  msgTime: { fontSize: 10, color: '#9CA3AF', marginTop: 3 },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 10, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  attachBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, maxHeight: 100, minHeight: 38, backgroundColor: '#F9FAFB', borderRadius: 19, paddingHorizontal: 14, paddingVertical: 9, fontSize: 14, color: '#111827' },
  sendBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#4F46E5', alignItems: 'center', justifyContent: 'center' },
  gateWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30, paddingTop: 40 },
  gateIcon: { width: 110, height: 110, borderRadius: 55, backgroundColor: '#EEF2FF', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  gateTitle: { fontSize: 22, fontWeight: '800', color: '#111827', marginBottom: 8 },
  gateSub: { fontSize: 13, color: '#6B7280', textAlign: 'center', lineHeight: 19, maxWidth: 300, marginBottom: 24 },
  gateBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#4F46E5', paddingHorizontal: 22, paddingVertical: 13, borderRadius: 12, marginBottom: 28 },
  gateBtnText: { color: '#fff', fontSize: 14, fontWeight: '800' },
  gateBenefits: { gap: 10 },
  gateBenefit: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  gateBenefitText: { fontSize: 13, color: '#374151', fontWeight: '600' },
});

