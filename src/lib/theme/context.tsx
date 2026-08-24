'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemeColor {
  id: string;
  name: string;
  primary: string;
  primaryHover: string;
  primaryLight: string;
  skyAccent: string;
}

export const THEME_PALETTES: ThemeColor[] = [
  {
    id: 'saeed-emerald',
    name: 'Saeed Emerald (Default)',
    primary: '#0B8D74',
    primaryHover: '#097762',
    primaryLight: '#E6F4F1',
    skyAccent: '#38BDF8',
  },
  {
    id: 'sky-blue',
    name: 'Ocean Sky Blue',
    primary: '#0284C7',
    primaryHover: '#0369A1',
    primaryLight: '#E0F2FE',
    skyAccent: '#38BDF8',
  },
  {
    id: 'forest-green',
    name: 'Deep Forest Green',
    primary: '#065F46',
    primaryHover: '#044E39',
    primaryLight: '#ECFDF5',
    skyAccent: '#34D399',
  },
  {
    id: 'amber-harvest',
    name: 'Golden Harvest Amber',
    primary: '#D97706',
    primaryHover: '#B45309',
    primaryLight: '#FEF3C7',
    skyAccent: '#F59E0B',
  },
  {
    id: 'royal-indigo',
    name: 'Royal Indigo',
    primary: '#4F46E5',
    primaryHover: '#4338CA',
    primaryLight: '#EEF2FF',
    skyAccent: '#818CF8',
  },
];

interface ThemeContextType {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  activeColor: ThemeColor;
  setColorPalette: (paletteId: string) => void;
  customHex: string;
  setCustomHex: (hex: string) => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: (open: boolean) => void;
  toggleMobileSidebar: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('light');
  const [activeColor, setActiveColor] = useState<ThemeColor>(THEME_PALETTES[0]);
  const [customHex, setCustomHexState] = useState<string>('#0B8D74');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  useEffect(() => {
    const savedMode = localStorage.getItem('saeed_theme_mode') as ThemeMode;
    if (savedMode && ['light', 'dark', 'system'].includes(savedMode)) {
      setModeState(savedMode);
    }
    const savedPalette = localStorage.getItem('saeed_theme_palette');
    if (savedPalette) {
      const found = THEME_PALETTES.find(p => p.id === savedPalette);
      if (found) {
        setActiveColor(found);
      }
    }
    const savedCustomHex = localStorage.getItem('saeed_custom_hex');
    if (savedCustomHex) {
      setCustomHexState(savedCustomHex);
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const isDark =
      mode === 'dark' ||
      (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    // Apply active theme colors
    root.style.setProperty('--color-primary', activeColor.primary);
    root.style.setProperty('--color-primary-hover', activeColor.primaryHover);
    root.style.setProperty('--color-primary-light', activeColor.primaryLight);
    root.style.setProperty('--color-accent-sky', activeColor.skyAccent);
  }, [mode, activeColor]);

  const setMode = (newMode: ThemeMode) => {
    setModeState(newMode);
    localStorage.setItem('saeed_theme_mode', newMode);
  };

  const setColorPalette = (paletteId: string) => {
    const found = THEME_PALETTES.find(p => p.id === paletteId);
    if (found) {
      setActiveColor(found);
      localStorage.setItem('saeed_theme_palette', paletteId);
    }
  };

  const setCustomHex = (hex: string) => {
    setCustomHexState(hex);
    const customPalette: ThemeColor = {
      id: 'custom',
      name: 'Custom Palette',
      primary: hex,
      primaryHover: hex,
      primaryLight: '#F0FDF4',
      skyAccent: '#38BDF8',
    };
    setActiveColor(customPalette);
    localStorage.setItem('saeed_custom_hex', hex);
    localStorage.setItem('saeed_theme_palette', 'custom');
  };

  const toggleSidebar = () => {
    setSidebarCollapsed(prev => !prev);
  };

  const toggleMobileSidebar = () => {
    setMobileSidebarOpen(prev => !prev);
  };

  return (
    <ThemeContext.Provider
      value={{
        mode,
        setMode,
        activeColor,
        setColorPalette,
        customHex,
        setCustomHex,
        sidebarCollapsed,
        toggleSidebar,
        mobileSidebarOpen,
        setMobileSidebarOpen,
        toggleMobileSidebar,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
