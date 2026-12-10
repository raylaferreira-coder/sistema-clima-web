import React from 'react';
import styles from './Modal.module.css';

export default function Modal({ isOpen, onClose, titulo, children }) {

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay} onClick={onClose}>

      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        <header className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>{titulo}</h2>
          <button 
            type="button" 
            className={styles.closeBtn} 
            onClick={onClose} 
            aria-label="Fechar janela"
          >
            &times;
          </button>
        </header>

        <div className={styles.modalBody}>
          {children}
        </div>
      </div>
    </div>
  );
}
