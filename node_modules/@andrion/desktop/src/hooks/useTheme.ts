import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Theme = 'light' | 'dark' | 'system';

interface ThemeState {
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  initializeTheme: () => void;
}

export const useTheme = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'system',
      resolvedTheme: 'light',

      setTheme: (theme) => {
        set({ theme });
        get().applyTheme(theme);
      },

      toggleTheme: () => {
        const { theme, resolvedTheme } = get();
        const newTheme = theme === 'system' 
          ? (resolvedTheme === 'dark' ? 'light' : 'dark')
          : theme === 'dark' ? 'light' : 'dark';
        set({ theme: newTheme });
        get().applyTheme(newTheme);
      },

      initializeTheme: () => {
        const { theme } = get();
        get().applyTheme(theme);
      },

      applyTheme: (theme: Theme) => {
        let resolved: 'light' | 'dark';
        
        if (theme === 'system') {
          resolved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        } else {
          resolved = theme;
        }

        document.documentElement.classList.toggle('dark', resolved === 'dark');
        set({ resolvedTheme: resolved });
      },
    }),
    {
      name: 'andrion-theme',
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.initializeTheme();
          
          // Listen for system theme changes
          const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
          mediaQuery.addEventListener('change', () => {
            if (state.theme === 'system') {
              state.applyTheme('system');
            }
          });
        }
      },
    }
  )
);