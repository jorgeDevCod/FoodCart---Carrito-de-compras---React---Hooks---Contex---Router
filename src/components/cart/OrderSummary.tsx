import type { ReactNode } from 'react'
import styles from './OrderSummary.module.css'
import { useCart } from '../../context/CartContext'

interface Props {
  children: ReactNode  // slot para el botón de acción (varía por página)
}

export function OrderSummary({ children }: Props) {
  const { items, totalItems, totalPrice } = useCart()

  const shipping = totalPrice > 30 ? 0 : 4.99
  const tax = totalPrice * 0.18
  const total = totalPrice + shipping + tax

  return (
    <aside className={styles.summary}>
      <h3 className={styles.title}>
        Resumen del pedido
      </h3>

      {/* Lista de items (solo en checkout) */}
      {items.length > 0 && (
        <ul className={styles.itemList}>
          {items.map((item) => (
            <li key={item.id} className={styles.itemRow}>
              <span className={styles.itemName}>
                {item.name} ×{item.quantity}
              </span>
              <span className={styles.itemPrice}>
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className={styles.row}>
        <span>Subtotal ({totalItems} items)</span>
        <span>${totalPrice.toFixed(2)}</span>
      </div>

      <div className={styles.row}>
        <span>Envío</span>
        {shipping === 0
          ? <span className={styles.free}>Gratis ✓</span>
          : <span>${shipping.toFixed(2)}</span>
        }
      </div>

      <div className={styles.row}>
        <span>IGV (18%)</span>
        <span>${tax.toFixed(2)}</span>
      </div>

      <div className={`${styles.row} ${styles.total}`}>
        <span>Total</span>
        <span className={styles.totalAmount}>${total.toFixed(2)}</span>
      </div>

      {totalPrice > 0 && totalPrice <= 30 && (
        <p className={styles.freeShippingHint}>
          📦 Agrega ${(30 - totalPrice).toFixed(2)} más para envío gratis
        </p>
      )}

      {children}
    </aside>
  )
}
