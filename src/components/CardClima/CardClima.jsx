import React from 'react';
import styles from './CardClima.module.css';

export default function CardClima({ titulo, descricao, onClick }) {
  return (
    <div className={styles.cardContainer} onClick={onClick} tabIndex={0}>
      <div className={styles.cardContent}>
        <h3 className={styles.cardTitle}>{titulo}</h3>
        <p className={styles.cardDesc}>{descricao}</p>
      </div>
    </div>
  );
}
