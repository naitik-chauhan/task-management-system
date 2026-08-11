'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import { Theme, ColorMode } from '@/types';

interface ThemeContextValue {
  theme: Theme;
  colorMode: ColorMode;
  setTheme: (t: Theme) => void;
  setColorMode: (c: ColorMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('light');
  const [colorMode, setColorModeState] = useState<ColorMode>('blue');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const storedTheme = (localStorage.getItem('theme') as Theme) || 'light';
    const storedColor =
      (localStorage.getItem('colorMode') as ColorMode) || 'blue';
    setThemeState(storedTheme);
    setColorModeState(storedColor);
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.setAttribute('data-color-mode', colorMode);
    localStorage.setItem('theme', theme);
    localStorage.setItem('colorMode', colorMode);
  }, [theme, colorMode, mounted]);

  const setTheme = (t: Theme) => setThemeState(t);
  const setColorMode = (c: ColorMode) => setColorModeState(c);

  return (
    <ThemeContext.Provider value={{ theme, colorMode, setTheme, setColorMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
