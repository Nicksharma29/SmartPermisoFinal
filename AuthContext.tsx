import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { storage } from '@/src/utils/storage';

export interface User { id: string; name: string; email: string; isGuest?: boolean; }
const BASE = process.env.EXPO_PUBLIC_BACKEND_URL || '';

interface Ctx {
  user: User | null;
  token: string | null;
  loading: boolean;
  history: ExamResult[];
  guestQuestionsUsed: number;
  incGuestQuestions: () => Promise<void>;
  login: (e: string, p: string) => Promise<{ ok: boolean; msg?: string }>;
  register: (n: string, e: string, p: string) => Promise<{ ok: boolean; msg?: string }>;
  loginGoogle: () => Promise<{ ok: boolean; msg?: string }>;
  loginGuest: () => Promise<void>;
  logout: () => Promise<void>;
  saveExam: (r: Omit<ExamResult,'id'|'date'>) => Promise<void>;
  clearHistory: () => Promise<void>;
}

export interface ExamResult { id: string; date: string; score: number; total: number; wrong: number[]; time_seconds: number; }

const AuthContext = createContext<Ctx>({} as any);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<ExamResult[]>([]);
  const [guestQuestionsUsed, setGuestQ] = useState(0);

  useEffect(() => { (async () => {
    const tk = await storage.secureGet('sp_token', '') as string;
    const u = await storage.getItem('sp_user', null) as User | null;
    const h = await storage.getItem('sp_hist', '[]') as string;
    const gq = await storage.getItem('sp_guest_q', 0) as number;
    if (tk) setToken(tk);
    if (u) setUser(u);
    try { setHistory(JSON.parse(h)); } catch {}
    setGuestQ(gq || 0);
    setLoading(false);
  })(); }, []);

  const persistUser = async (u: User | null, tk: string | null) => {
    setUser(u); setToken(tk);
    if (u) await storage.setItem('sp_user', u as any); else await storage.removeItem('sp_user');
    if (tk) await storage.secureSet('sp_token', tk); else await storage.secureRemove('sp_token');
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      const r = await fetch(`${BASE}/api/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, password }) });
      const d = await r.json();
      if (!r.ok) return { ok: false, msg: d.detail || 'Error' };
      await persistUser(d.user, d.token);
      return { ok: true };
    } catch { return { ok: false, msg: 'Network error' }; }
  };

  const login = async (email: string, password: string) => {
    try {
      const r = await fetch(`${BASE}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      const d = await r.json();
      if (!r.ok) return { ok: false, msg: d.detail || 'Error' };
      await persistUser(d.user, d.token);
      return { ok: true };
    } catch { return { ok: false, msg: 'Network error' }; }
  };

  const loginGuest = async () => {
    const guest: User = { id: 'guest', name: 'Guest', email: 'guest@local', isGuest: true };
    await persistUser(guest, null);
  };

  const loginGoogle = async (): Promise<{ ok: boolean; msg?: string }> => {
    try {
      const redirectUrl = Platform.OS === 'web'
        ? (typeof window !== 'undefined' ? window.location.origin + '/' : '/')
        : Linking.createURL('auth');
      const authUrl = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
      let sessionToken: string | null = null;
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.location.href = authUrl;
        return { ok: true }; // handled on app mount
      } else {
        const result: any = await WebBrowser.openAuthSessionAsync(authUrl, redirectUrl);
        if (result?.type !== 'success' || !result?.url) return { ok: false, msg: 'Cancelled' };
        const m = result.url.match(/[#?&]session_id=([^&]+)/);
        sessionToken = m ? decodeURIComponent(m[1]) : null;
      }
      if (!sessionToken) return { ok: false, msg: 'No session token' };
      const r = await fetch(`${BASE}/api/auth/google-session`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ session_token: sessionToken }) });
      const d = await r.json();
      if (!r.ok) return { ok: false, msg: d.detail || 'Google auth failed' };
      await persistUser(d.user, d.token);
      return { ok: true };
    } catch (e: any) {
      return { ok: false, msg: e?.message || 'Google error' };
    }
  };

  // Web: detect session_id on mount
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const hash = window.location.hash || window.location.search;
    const m = hash.match(/[#?&]session_id=([^&]+)/);
    if (m) {
      const sid = decodeURIComponent(m[1]);
      window.history.replaceState(null, '', window.location.pathname);
      (async () => {
        const r = await fetch(`${BASE}/api/auth/google-session`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ session_token: sid }) });
        const d = await r.json();
        if (r.ok) await persistUser(d.user, d.token);
      })();
    }
  }, []);

  const logout = async () => { await persistUser(null, null); setHistory([]); await storage.setItem('sp_hist', '[]'); };

  const incGuestQuestions = async () => { const next = guestQuestionsUsed + 1; setGuestQ(next); await storage.setItem('sp_guest_q', next); };

  const saveExam: Ctx['saveExam'] = async (r) => {
    const item: ExamResult = { ...r, id: Math.random().toString(36).slice(2), date: new Date().toISOString() };
    const next = [item, ...history];
    setHistory(next);
    await storage.setItem('sp_hist', JSON.stringify(next));
    if (token) {
      try { await fetch(`${BASE}/api/results`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ ...r, category_stats: {} }) }); } catch {}
    }
  };

  const clearHistory = async () => { setHistory([]); await storage.setItem('sp_hist', '[]'); };

  return <AuthContext.Provider value={{ user, token, loading, history, guestQuestionsUsed, incGuestQuestions, login, register, loginGoogle, loginGuest, logout, saveExam, clearHistory }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
