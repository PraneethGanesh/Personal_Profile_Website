import { useEffect, useState } from 'react';

type ThemePreference = 'system' | 'light' | 'dark';
const nextTheme: Record<ThemePreference, ThemePreference> = { system: 'light', light: 'dark', dark: 'system' };

export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference>(() => {
    try {
      const saved = localStorage.getItem('portfolio-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch { /* Storage may be unavailable in private browsing. */ }
    return 'system';
  });
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => setSystemDark(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = preference === 'dark' || (preference === 'system' && systemDark) ? 'dark' : 'light';
    try { localStorage.setItem('portfolio-theme', preference); } catch { /* Keep the theme working without storage. */ }
  }, [preference, systemDark]);

  return { preference, next: nextTheme[preference], cycle: () => setPreference(current => nextTheme[current]) };
}
