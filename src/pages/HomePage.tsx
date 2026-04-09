import { Link } from 'react-router-dom'
import styles from './HomePage.module.css'

const CATEGORIES = [
  { emoji: '🧀', label: 'Lácteos',   q: 'cheese'    },
  { emoji: '🍫', label: 'Chocolates', q: 'chocolate' },
  { emoji: '🥤', label: 'Bebidas',   q: 'juice'     },
  { emoji: '🌾', label: 'Cereales',  q: 'cereals'   },
  { emoji: '🍝', label: 'Pastas',    q: 'pasta'     },
  { emoji: '🫙', label: 'Conservas', q: 'canned'    },
] as const

export function HomePage() {
  return (
    <>
      {/* ---- Hero ---- */}
      <section className={styles.hero}>
        <div className={styles.heroGlow} />
        <span className={styles.tag}>🌿 Powered by Open Food Facts</span>

        <h1 className={styles.heroTitle}>
          Tu mercado <span className={styles.accent}>gourmet</span>
          <br />en línea
        </h1>

        <p className={styles.heroSub}>
          Más de 3 millones de productos reales con información
          nutricional verificada.
        </p>

        <div className={styles.heroActions}>
          <Link to="/products" className="btn-primary">
            🛒 Explorar productos
          </Link>
          <Link to="/cart" className="btn-secondary">
            Ver carrito
          </Link>
        </div>
      </section>

      {/* ---- Categorías ---- */}
      <section className={styles.categories}>
        <div className={`container ${styles.inner}`}>
          <h2 className={styles.sectionTitle}>Categorías populares</h2>

          <div className={styles.grid}>
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.q}
                to={`/products?q=${cat.q}`}
                className={styles.catCard}
              >
                <span className={styles.catEmoji}>{cat.emoji}</span>
                <span className={styles.catLabel}>{cat.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
