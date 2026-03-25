import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const THEMES = {
  matrix: {
    id: 'matrix',
    name: 'Matrix',
    icon: '🟢',
    primary: '#00ff88',
    secondary: '#00d4ff',
    accent: '#00ff88'
  },
  cyberpunk: {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    icon: '🟣',
    primary: '#a855f7',
    secondary: '#ec4899',
    accent: '#c084fc'
  },
  amber: {
    id: 'amber',
    name: 'Âmbar',
    icon: '🟠',
    primary: '#f59e0b',
    secondary: '#fbbf24',
    accent: '#fcd34d'
  },
  ocean: {
    id: 'ocean',
    name: 'Ocean',
    icon: '🔵',
    primary: '#06b6d4',
    secondary: '#22d3ee',
    accent: '#67e8f9'
  }
};

export const useThemeStore = create(
  persist(
    (set) => ({
      theme: 'matrix',
      setTheme: (id) => set({ theme: id })
    }),
    { name: 'osint-theme' }
  )
);

export function applyTheme(themeId) {
  document.documentElement.setAttribute('data-theme', themeId === 'matrix' ? '' : themeId);
}
