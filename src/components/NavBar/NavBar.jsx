import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import styles from './NavBar.module.css';

export default function NavBar() {
  const { isDark, toggleTheme, aumentarFonte, diminuirFonte, resetFonte } = useTheme();
  const navigate = useNavigate();

  function handleLogout() {
    
    localStorage.removeItem('usuario_nome');
    localStorage.removeItem('usuario_funcao');
    navigate('/');
  }

  return (
    <header className={styles.navContainer}>
     
      <div className={styles.logoArea} onClick={() => navigate('/home')}>
        <div className={styles.logoIcon}>🌤️</div>
        <h1 className={styles.logoText}>Sistema Meteorológico</h1>
      </div>

      
      <div className={styles.centerArea}>
        <div className={styles.fontControls} aria-label="Controle do tamanho da fonte">
          <button onClick={diminuirFonte} title="Diminuir fonte" className={styles.btnAccess}>A-</button>
          <button onClick={resetFonte} title="Tamanho normal" className={styles.btnAccessDefault}>A</button>
          <button onClick={aumentarFonte} title="Aumentar fonte" className={styles.btnAccess}>A+</button>
        </div>

        <button 
          onClick={toggleTheme} 
          className={styles.themeToggleBtn}
          aria-label="Alternar modo claro e escuro"
        >
          {isDark ? (
            <span className={styles.themeContent}>☀️ <span className={styles.themeText}>Diurno</span></span>
          ) : (
            <span className={styles.themeContent}>🌙 <span className={styles.themeText}>Noturno</span></span>
          )}
        </button>
      </div>

      
      <div className={styles.rightArea}>
        <button onClick={handleLogout} className={styles.logoutBtn}>
          Logout
        </button>
      </div>
    </header>
  );
}
