import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('clima-theme') === 'dark';
  });

 const [fontLevel, setFontLevel] = useState(() => {
  const salvo = localStorage.getItem('clima-font-scale');
  return salvo ? parseInt(salvo, 10) : 100; 
});

  function toggleTheme() {
    setIsDark((prev) => !prev);
  }

  function aumentarFonte() {
    setFontLevel((prev) => Math.min(prev + 10, 130));
  }

  function diminuirFonte() {
    setFontLevel((prev) => Math.max(prev - 10, 90));
  }

  function resetFonte() {
    setFontLevel(100);
  }

  useEffect(() => {
  const temaAtual = isDark ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', temaAtual);
  document.documentElement.style.fontSize = `${fontLevel}%`;

  localStorage.setItem('clima-theme', temaAtual);
  localStorage.setItem('clima-font-scale', fontLevel.toString());
}, [isDark, fontLevel]);


  return (
    <ThemeContext.Provider 
      value={{ isDark, toggleTheme, fontLevel, aumentarFonte, diminuirFonte, resetFonte }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme deve ser usado dentro de um ThemeProvider');
  }
  return context;
}
