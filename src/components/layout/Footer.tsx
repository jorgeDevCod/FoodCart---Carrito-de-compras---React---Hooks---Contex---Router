import styles from './Footer.module.css'

export function Footer() {
  return (
    <footer className={styles.footer}>
      <p>
        FoodCart © 2025 — Datos reales de{' '}
        <span className={styles.accent}>Open Food Facts</span>
        {' '}· Precios simulados
      </p>
    </footer>
  )
}
