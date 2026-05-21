import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Session, User } from '@supabase/supabase-js';

export type UserRole = 'Tenant' | 'Owner' | 'PG Manager' | 'Broker' | 'Admin';

export type Profile = {
  id: string;
  email: string | null;
  phone: string | null;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  preferred_city: string | null;
  preferred_budget_max: number | null;
  preferred_property_types: string[] | null;
  preferred_gender: string | null;
  food_pref: string | null;
  cleanliness: number | null;
  smoking: boolean | null;
  drinking: boolean | null;
  kyc_verified: boolean | null;
  trust_score: number | null;
};

type AppState = {
  // auth
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  authLoading: boolean;
  showAuthModal: boolean;
  setShowAuthModal: (v: boolean) => void;
  requireAuth: (cb?: () => void) => boolean;
  signInEmail: (email: string, password: string) => Promise<{ error: string | null }>;
  signUpEmail: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>;
  sendOtp: (phone: string) => Promise<{ error: string | null }>;
  verifyOtp: (phone: string, token: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  updateProfile: (patch: Partial<Profile>) => Promise<{ error: string | null }>;

  // existing app state
  savedIds: string[];
  toggleSaved: (id: string) => void;
  isSaved: (id: string) => boolean;
  role: UserRole;
  setRole: (role: UserRole) => void;
  recentSearches: string[];
  addRecentSearch: (q: string) => void;
  bookings: { id: string; propertyId: string; type: 'visit' | 'booking'; date: string; status: string }[];
  addBooking: (b: { propertyId: string; type: 'visit' | 'booking'; date: string }) => void;
};

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  // Auth state
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // App state
  const [savedIds, setSavedIds] = useState<string[]>(['p1', 'p3']);
  const [role, setRole] = useState<UserRole>('Tenant');
  const [recentSearches, setRecentSearches] = useState<string[]>([
    '2BHK near Koramangala under 25k',
    'Female PG HSR Layout',
    'Pet friendly Indiranagar',
  ]);
  const [bookings, setBookings] = useState<AppState['bookings']>([
    { id: 'b1', propertyId: 'p1', type: 'visit', date: '2026-05-22', status: 'Confirmed' },
    { id: 'b2', propertyId: 'p3', type: 'booking', date: '2026-06-01', status: 'Pending Owner' },
  ]);

  // Hydrate session on mount + listen to auth changes
  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setAuthLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
      setUser(sess?.user ?? null);
      if (!sess) setProfile(null);
    });
    return () => { mounted = false; sub.subscription.unsubscribe(); };
  }, []);

  // Load profile when user changes
  useEffect(() => {
    if (!user) { setProfile(null); return; }
    (async () => {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
      if (error) { console.warn('profile load error', error.message); return; }
      if (data) {
        setProfile(data as Profile);
      } else {
        // Auto-create profile row on first login
        const newProfile = {
          id: user.id,
          email: user.email ?? null,
          phone: user.phone ?? null,
          full_name: (user.user_metadata as any)?.full_name ?? null,
          avatar_url: null,
          bio: null,
          preferred_city: 'Bengaluru',
          preferred_budget_max: 50000,
          preferred_property_types: null,
          preferred_gender: null,
          food_pref: null,
          cleanliness: null,
          smoking: false,
          drinking: false,
          kyc_verified: false,
          trust_score: 50,
        };
        const { data: inserted, error: iErr } = await supabase.from('profiles').insert(newProfile).select().single();
        if (!iErr && inserted) setProfile(inserted as Profile);
      }
    })();
  }, [user]);

  const signInEmail = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  }, []);

  const signUpEmail = useCallback(async (email: string, password: string, fullName: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    return { error: error?.message ?? null };
  }, []);

  const sendOtp = useCallback(async (phone: string) => {
    const { error } = await supabase.auth.signInWithOtp({ phone });
    return { error: error?.message ?? null };
  }, []);

  const verifyOtp = useCallback(async (phone: string, token: string) => {
    const { error } = await supabase.auth.verifyOtp({ phone, token, type: 'sms' });
    return { error: error?.message ?? null };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const updateProfile = useCallback(async (patch: Partial<Profile>) => {
    if (!user) return { error: 'Not signed in' };
    const { data, error } = await supabase.from('profiles').update(patch).eq('id', user.id).select().single();
    if (!error && data) setProfile(data as Profile);
    return { error: error?.message ?? null };
  }, [user]);

  const requireAuth = useCallback((cb?: () => void) => {
    if (user) { cb?.(); return true; }
    setShowAuthModal(true);
    return false;
  }, [user]);

  const toggleSaved = (id: string) =>
    setSavedIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  const isSaved = (id: string) => savedIds.includes(id);
  const addRecentSearch = (q: string) => {
    if (!q.trim()) return;
    setRecentSearches(prev => [q, ...prev.filter(x => x !== q)].slice(0, 8));
  };
  const addBooking: AppState['addBooking'] = (b) =>
    setBookings(prev => [
      { id: `b${Date.now()}`, status: b.type === 'visit' ? 'Confirmed' : 'Pending Owner', ...b },
      ...prev,
    ]);

  return (
    <AppContext.Provider value={{
      session, user, profile, authLoading, showAuthModal, setShowAuthModal,
      requireAuth, signInEmail, signUpEmail, sendOtp, verifyOtp, signOut, updateProfile,
      savedIds, toggleSaved, isSaved, role, setRole, recentSearches, addRecentSearch, bookings, addBooking,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
