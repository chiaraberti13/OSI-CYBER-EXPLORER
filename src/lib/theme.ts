import { useEffect, useState } from 'react';
import { useStore } from '../store';

export type EffectiveTheme = 'light' | 'dark';

const QUERY = '(prefers-color-scheme: dark)';

const systemTheme = (): EffectiveTheme =>
  typeof matchMedia === 'function' && matchMedia(QUERY).matches ? 'dark' : 'light';

/** Sets `data-theme` on <html> and keeps the browser UI colour in step with Day/Night. */
export function applyTheme(theme: EffectiveTheme): void {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#020617' : '#f8fafc');
}

/** The theme in force: the explicit choice, or the operating-system setting (followed live). */
export function useEffectiveTheme(): EffectiveTheme {
  const chosen = useStore((state) => state.theme);
  const [system, setSystem] = useState<EffectiveTheme>(systemTheme);
  useEffect(() => {
    if (typeof matchMedia !== 'function') return;
    const media = matchMedia(QUERY);
    const onChange = () => setSystem(media.matches ? 'dark' : 'light');
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);
  return chosen === 'system' ? system : chosen;
}

/** Applied before the first render so a returning visitor never sees the wrong theme flash. */
export function applyInitialTheme(): void {
  const chosen = useStore.getState().theme;
  applyTheme(chosen === 'system' ? systemTheme() : chosen);
}
