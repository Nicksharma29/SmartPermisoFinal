// Design tokens — matches design_guidelines.json
export const C = {
  primary: '#2563eb', primaryDark: '#1d4ed8', primaryLight: '#eff6ff',
  navy: '#0f172a', navyMid: '#1e3a8a', navySoft: '#475569',
  bg: '#ffffff', surface: '#f8fafc', border: '#e2e8f0', borderLight: '#f1f5f9',
  success: '#22c55e', successLight: '#dcfce7',
  error: '#ef4444', errorLight: '#fee2e2',
  warning: '#f59e0b', warningLight: '#fef3c7',
  text: '#0f172a', textMuted: '#64748b', textLight: '#94a3b8',
};
export const R = { sm: 8, md: 16, lg: 24, xl: 32, pill: 9999 };
export const S = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
export const SH = {
  card: { shadowColor: '#0f172a', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 12, elevation: 2 },
  floating: { shadowColor: '#2563eb', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 8 },
};
