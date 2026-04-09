import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { QtyControl } from '../components/ui/QtyControl'
import { OrderSummary } from '../components/cart/OrderSummary'
import styles from './CartPage.module.css'

export function CartPage() {
  const { items, updateQty, removeItem } = useCart()
  const navigate = useNavigate()

  /* ---- Carrito vacío ---- */
  if (items.length === 0) {
    return (
      <div className={`${styles.page} container`}>
        <div className={styles.emptyBox}>
          <div className={styles.emptyIcon}>🛒</div>
          <h3>Tu carrito está vacío</h3>
          <p>Agrega productos para continuar</p>
          <Link to="/products" className="btn-primary" style={{ marginTop: 24, display: 'inline-flex' }}>
            Explorar productos
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className={`${styles.page} container`}>
      <h2 className={styles.title}>
        Tu Carrito ({items.reduce((a, i) => a + i.quantity, 0)} items)
      </h2>

      <div className={styles.layout}>
        {/* Lista de items */}
        <ul className={styles.itemList}>
          {items.map((item) => (
            <li key={item.id} className={styles.item}>
              <div className={styles.itemImg}>
                {item.image
                  ? <img src={item.image} alt={item.name} />
                  : <span>🥫</span>
                }
              </div>

              <div className={styles.itemInfo}>
                <div className={styles.itemName}>{item.name || 'Producto'}</div>
                {item.brand && <div className={styles.itemBrand}>{item.brand}</div>}
              </div>

              <div className={styles.itemActions}>
                <QtyControl
                  value={item.quantity}
                  onChange={(qty) => updateQty(item.id, qty)}
                  min={0}
                  small
                />
                <div className={styles.itemPrice}>
                  ${(item.price * item.quantity).toFixed(2)}
                </div>
                <button
                  className={styles.removeBtn}
                  onClick={() => removeItem(item.id)}
                  title="Eliminar"
                >
                  🗑
                </button>
              </div>
            </li>
          ))}
        </ul>

        {/* Resumen lateral */}
        <OrderSummary>
          <button className={styles.checkoutBtn} onClick={() => navigate('/checkout')}>
            Proceder al pago →
          </button>
          <Link
            to="/products"
            className={styles.continueLink}
          >
            ← Seguir comprando
          </Link>
        </OrderSummary>
      </div>
    </div>
  )
}
