import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState('light');
  const [accentColor, setAccentColor] = useState('blue');

  // Initialize theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('app-theme') || 'light';
    const savedColor = localStorage.getItem('app-accent-color') || 'blue';

    console.log('ThemeContext: Initializing with theme:', savedTheme, 'color:', savedColor);

    // Apply theme immediately to prevent flash
    applyTheme(savedTheme, savedColor);

    setTheme(savedTheme);
    setAccentColor(savedColor);

    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemThemeChange = (e) => {
      if (savedTheme === 'system') {
        applyTheme('system', savedColor);
      }
    };

    mediaQuery.addEventListener('change', handleSystemThemeChange);
    return () => mediaQuery.removeEventListener('change', handleSystemThemeChange);
  }, []);

  // Apply theme to document
  const applyTheme = (selectedTheme, selectedColor) => {
    const root = document.documentElement;

    console.log('ThemeContext: Applying theme:', selectedTheme);

    // Remove existing theme classes from both html and body
    root.classList.remove('light', 'dark');
    document.body.classList.remove('light', 'dark');

    // Apply theme
    let effectiveTheme = selectedTheme;
    if (selectedTheme === 'system') {
      effectiveTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      console.log('ThemeContext: System theme detected as:', effectiveTheme);
    }

    console.log('ThemeContext: Adding theme class:', effectiveTheme);
    root.classList.add(effectiveTheme);
    document.body.classList.add(effectiveTheme);

    // Force a style recalculation
    root.style.colorScheme = effectiveTheme;

    console.log('ThemeContext: Current root classes:', root.className);
    console.log('ThemeContext: Current body classes:', document.body.className);

    // Apply accent color CSS variables
    const colorMap = {
      blue: { 
        primary: '59 130 246', 
        secondary: '37 99 235',
        light: '219 234 254',
        dark: '30 58 138'
      },
      purple: { 
        primary: '147 51 234', 
        secondary: '126 34 206',
        light: '243 232 255',
        dark: '88 28 135'
      },
      green: { 
        primary: '34 197 94', 
        secondary: '22 163 74',
        light: '220 252 231',
        dark: '20 83 45'
      },
      red: { 
        primary: '239 68 68', 
        secondary: '220 38 38',
        light: '254 226 226',
        dark: '127 29 29'
      },
      orange: { 
        primary: '249 115 22', 
        secondary: '234 88 12',
        light: '255 237 213',
        dark: '154 52 18'
      },
      pink: { 
        primary: '236 72 153', 
        secondary: '219 39 119',
        light: '252 231 243',
        dark: '131 24 67'
      },
      indigo: { 
        primary: '99 102 241', 
        secondary: '79 70 229',
        light: '224 231 255',
        dark: '54 47 120'
      },
      teal: { 
        primary: '20 184 166', 
        secondary: '13 148 136',
        light: '204 251 241',
        dark: '19 78 74'
      }
    };

    const colors = colorMap[selectedColor];
    root.style.setProperty('--color-primary', colors.primary);
    root.style.setProperty('--color-primary-dark', colors.secondary);
    root.style.setProperty('--color-primary-light', colors.light);
    root.style.setProperty('--color-primary-darker', colors.dark);
  };

  // Update theme
  const updateTheme = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('app-theme', newTheme);
    applyTheme(newTheme, accentColor);
  };

  // Update accent color
  const updateAccentColor = (newColor) => {
    setAccentColor(newColor);
    localStorage.setItem('app-accent-color', newColor);
    applyTheme(theme, newColor);
  };

  // Get current effective theme (resolves 'system' to actual theme)
  const getEffectiveTheme = () => {
    if (theme === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return theme;
  };

  const value = {
    theme,
    accentColor,
    updateTheme,
    updateAccentColor,
    getEffectiveTheme,
    applyTheme
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeProvider;
