import { Link, useLocation } from 'react-router-dom'
import styles from './Navbar.module.css'
import { useCart } from '../../context/CartContext'

export function Navbar() {
  const { totalItems } = useCart()
  const { pathname } = useLocation()

  return (
    <nav className={styles.navbar}>
      <div className={styles.inner}>
        <Link to="/" className={styles.logo}>
          🥘 FoodCart
        </Link>

        <div className={styles.nav}>
          <Link
            to="/"
            className={`${styles.link} ${pathname === '/' ? styles.active : ''}`}
          >
            Inicio
          </Link>
          <Link
            to="/products"
            className={`${styles.link} ${pathname.startsWith('/products') ? styles.active : ''}`}
          >
            Productos
          </Link>
        </div>

        <Link to="/cart" className={styles.cartBtn}>
          🛒 Carrito
          {totalItems > 0 && (
            <span className={styles.badge}>{totalItems}</span>
          )}
        </Link>
      </div>
    </nav>
  )
}
