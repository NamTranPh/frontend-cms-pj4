import React, { useState, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { ThemeContext, type Theme } from './theme.types';

interface ViewTransitionDocument {
  startViewTransition?: (callback: () => void) => { finished: Promise<void>; skipTransition: () => void };
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem('theme');
    return (savedTheme === 'light' || savedTheme === 'dark') ? savedTheme : 'dark';
  });
  const requestedThemeRef = useRef<Theme>(theme);
  const requestVersionRef = useRef(0);
  const activeTransitionRef = useRef<{ finished: Promise<void>; skipTransition: () => void } | null>(null);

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
    const nextTheme = requestedThemeRef.current === 'dark' ? 'light' : 'dark';
    requestedThemeRef.current = nextTheme;
    const version = ++requestVersionRef.current;
    activeTransitionRef.current?.skipTransition();
    const root = document.documentElement;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateTheme = () => {
      if (version !== requestVersionRef.current) return;
      flushSync(() => {
      root.classList.toggle('dark', nextTheme === 'dark');
      localStorage.setItem('theme', nextTheme);
      setThemeState(nextTheme);
      });
    };

    const transitionDocument = document as unknown as ViewTransitionDocument;
    if (origin && !reducedMotion && transitionDocument.startViewTransition) {
      root.style.setProperty('--theme-ripple-x', `${origin.x}px`);
      root.style.setProperty('--theme-ripple-y', `${origin.y}px`);
      const transition = transitionDocument.startViewTransition(updateTheme);
      activeTransitionRef.current = transition;
      void transition.finished.finally(() => {
        if (activeTransitionRef.current === transition) activeTransitionRef.current = null;
      });
    } else {
      activeTransitionRef.current = null;
      updateTheme();
    }
  };

  const setTheme = (newTheme: Theme) => {
    requestedThemeRef.current = newTheme;
    ++requestVersionRef.current;
    activeTransitionRef.current?.skipTransition();
    setThemeState(newTheme);
  };

  const toggleThemeRef = useRef(toggleTheme);
  toggleThemeRef.current = toggleTheme;

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!activeTransitionRef.current || event.button !== 0 || !event.isPrimary) return;
      const toggle = Array.from(document.querySelectorAll<HTMLElement>('[data-theme-toggle]'))
        .find((element) => {
          const rect = element.getBoundingClientRect();
          return event.clientX >= rect.left && event.clientX <= rect.right
            && event.clientY >= rect.top && event.clientY <= rect.bottom;
        });
      if (!toggle) return;
      event.preventDefault();
      event.stopPropagation();
      toggleThemeRef.current({ x: event.clientX, y: event.clientY });
    };
    document.addEventListener('pointerdown', handlePointerDown, true);
    return () => document.removeEventListener('pointerdown', handlePointerDown, true);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
