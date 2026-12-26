import React, { useState, useEffect } from 'react';
import { flushSync } from 'react-dom';
import { ThemeContext, type Theme } from './theme.types';

interface ViewTransitionDocument {
  startViewTransition?: (callback: () => void) => unknown;
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem('theme');
    return (savedTheme === 'light' || savedTheme === 'dark') ? savedTheme : 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = (origin?: { x: number; y: number }) => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateTheme = () => flushSync(() => {
      root.classList.toggle('dark', nextTheme === 'dark');
      localStorage.setItem('theme', nextTheme);
      setThemeState(nextTheme);
    });

    const transitionDocument = document as unknown as ViewTransitionDocument;
    if (origin && !reducedMotion && transitionDocument.startViewTransition) {
      root.style.setProperty('--theme-ripple-x', `${origin.x}px`);
      root.style.setProperty('--theme-ripple-y', `${origin.y}px`);
      transitionDocument.startViewTransition(updateTheme);
    } else updateTheme();
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
