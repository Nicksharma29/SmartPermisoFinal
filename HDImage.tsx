// Lazy-loaded HD AI image for DGT questions.
// - Default: renders the existing SVG (children).
// - User taps "✨ HD" → calls /api/image/generate (Gemini Nano Banana).
// - Generated image is cached in storage by question_id forever.
// - Backend also caches in MongoDB so other users get it instantly.
import React, { useEffect, useState } from 'react';
import { View, Image, TouchableOpacity, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { storage } from '@/src/utils/storage';
import { C, R } from '@/src/theme';

const BASE = process.env.EXPO_PUBLIC_BACKEND_URL || '';
const KEY = (id: number) => `sp_hd_q${id}`;

interface Props {
  questionId: number;
  prompt: string;     // Spanish scenario text (uses q_es)
  children: React.ReactNode; // SVG fallback
}

export default function HDImage({ questionId, prompt, children }: Props) {
  const [b64, setB64] = useState<string | null>(null);
  const [mime, setMime] = useState<string>('image/png');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    (async () => {
      const cached = await storage.getItem(KEY(questionId), '') as string;
      const cachedMime = await storage.getItem(`${KEY(questionId)}_mime`, '') as string;
      if (cached) {
        setB64(cached);
        if (cachedMime) setMime(cachedMime);
      }
    })();
  }, [questionId]);

  const generate = async () => {
    if (loading) return;
    setErr(''); setLoading(true);
    try {
      const r = await fetch(`${BASE}/api/image/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question_id: questionId, prompt }),
      });
      const d = await r.json();
      if (!r.ok || !d.image_b64) {
        setErr(d.detail || 'Failed');
      } else {
        setB64(d.image_b64);
        setMime(d.mime_type || 'image/png');
        await storage.setItem(KEY(questionId), d.image_b64);
        await storage.setItem(`${KEY(questionId)}_mime`, d.mime_type || 'image/png');
      }
    } catch (e: any) {
      setErr('Network');
    } finally {
      setLoading(false);
    }
  };

  if (b64) {
    return (
      <View style={s.wrap}>
        <Image source={{ uri: `data:${mime};base64,${b64}` }} style={s.img} resizeMode="cover" />
        <View style={s.badge}>
          <Text style={s.badgeText}>✨ HD</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={s.wrap}>
      {children}
      <TouchableOpacity style={s.hdBtn} onPress={generate} disabled={loading}>
        {loading
          ? <ActivityIndicator color="#fff" size="small" />
          : <Text style={s.hdText}>{err ? `⚠️ Retry` : `✨ HD`}</Text>}
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'relative', width: '100%' },
  img: { width: '100%', height: 200, borderRadius: R.md, backgroundColor: '#dbeafe' },
  badge: { position: 'absolute', top: 8, left: 8, backgroundColor: '#2563ebcc', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 },
  badgeText: { color: '#fff', fontWeight: '800', fontSize: 11 },
  hdBtn: { position: 'absolute', bottom: 8, right: 8, backgroundColor: '#2563ebee', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99 },
  hdText: { color: '#fff', fontWeight: '800', fontSize: 11 },
});
