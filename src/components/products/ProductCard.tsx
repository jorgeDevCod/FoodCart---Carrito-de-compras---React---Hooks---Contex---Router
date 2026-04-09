import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { normalizeProduct } from '../../utils'
import { NutriscoreBadge } from '../ui/NutriscoreBadge'
import type { RawProduct } from '../../types'
import styles from './ProductCard.module.css'

interface Props {
  product: RawProduct
}

export function ProductCard({ product }: Props) {
  const { addItem } = useCart()
  const navigate = useNavigate()
  const [added, setAdded] = useState(false)

  const normalized = normalizeProduct(product)
  const { id, name, brand, price, image, category, nutriscore } = normalized

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation() // Evita navegar al detalle
    addItem(normalized)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <div className={styles.card} onClick={() => navigate(`/product/${id}`)}>
      <div className={styles.imgWrap}>
        {image ? (
          <img src={image} alt={name} loading="lazy" className={styles.img} />
        ) : (
          <span className={styles.placeholder}>🥫</span>
        )}
      </div>

      <div className={styles.body}>
        <div className={styles.category}>{category}</div>
        <div className={styles.name}>{name}</div>
        {brand && <div className={styles.brand}>{brand}</div>}
        <NutriscoreBadge grade={nutriscore} />

        <div className={styles.footer}>
          <div className={styles.price}>
            ${price} <span className={styles.unit}>/ud</span>
          </div>
          <button
            className={`${styles.addBtn} ${added ? styles.added : ''}`}
            onClick={handleAdd}
            title="Agregar al carrito"
          >
            {added ? '✓' : '+'}
          </button>
        </div>
      </div>
    </div>
  )
}
