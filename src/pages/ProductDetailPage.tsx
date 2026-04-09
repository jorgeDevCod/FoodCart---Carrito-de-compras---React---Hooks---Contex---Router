import { useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { NutriscoreBadge } from '../components/ui/NutriscoreBadge'
import { QtyControl } from '../components/ui/QtyControl'
import useFetch from '../hooks/useFetch'
import { buildDetailUrl, getSimulatedPrice } from '../utils/index'
import type { ProductDetailResponse } from '../types/index'
import styles from './ProductDetailPage.module.css'

export function ProductDetailPage() {
  const { id = '' } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { addItem, items } = useCart()
  const [qty, setQty] = useState(1)

  const { data, loading, error } = useFetch<ProductDetailResponse>(
    id ? buildDetailUrl(id) : null
  )

  const product = data?.product
  const cartItem = items.find((item) => item.id === id)

  /* ---- Loading ---- */
  if (loading) {
    return (
      <div className={`${styles.page} container`}>
        <div className={styles.loadingGrid}>
          <div className={styles.skeletonImg} />
          <div className={styles.skeletonInfo}>
            {[40, 65, 80, 35, 90].map((w, i) => (
              <div key={i} className={styles.skeletonLine} style={{ width: `${w}%` }} />
            ))}
          </div>
        </div>
      </div>
    )
  }

  /* ---- Error / not found ---- */
  if (error || !product) {
    return (
      <div className={`${styles.page} container`}>
        <div className={styles.errorBox}>
          <h3>Producto no encontrado</h3>
          <p>El código {id} no existe en Open Food Facts.</p>
          <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => navigate(-1)}>
            ← Volver
          </button>
        </div>
      </div>
    )
  }

  const price = getSimulatedPrice(id)
  const imgUrl = product.image_url ?? product.image_front_url ?? product.image_small_url ?? ''
  const category = product.categories?.split(',')[0]?.trim() ?? 'Alimento'
  const brand = product.brands?.split(',')[0]?.trim() ?? ''

  const handleAdd = () => {
    for (let i = 0; i < qty; i++) {
      addItem({ id, name: product.product_name, brand, price, image: imgUrl, category, nutriscore: product.nutriscore_grade })
    }
  }

  
  return (
    <div className={`${styles.page} container`}>
      <Link to="/products" className={styles.backLink}>
        ← Volver a productos
      </Link>

      <div className={styles.grid}>
        {/* Imagen */}
        <div className={styles.imgWrap}>
          {imgUrl
            ? <img src={imgUrl} alt={product.product_name} className={styles.img} />
            : <span className={styles.placeholder}>🥫</span>
          }
        </div>

        {/* Info */}
        <div className={styles.info}>
          <div className={styles.category}>{category}</div>

          <h1 className={styles.name}>{product.product_name || 'Producto'}</h1>

          {brand && <p className={styles.brand}>por {brand}</p>}

          <NutriscoreBadge grade={product.nutriscore_grade} />

          <div className={styles.price}>
            ${price} <small className={styles.priceSub}>/ unidad</small>
          </div>

          {product.ingredients_text && (
            <div className={styles.ingredients}>
              <h4 className={styles.ingredientsTitle}>Ingredientes</h4>
              <p className={styles.ingredientsText}>
                {product.ingredients_text.slice(0, 200)}
                {product.ingredients_text.length > 200 ? '…' : ''}
              </p>
            </div>
          )}

          <div className={styles.addRow}>
            <QtyControl value={qty} onChange={setQty} />
            <button className={styles.addBtn} onClick={handleAdd}>
              {cartItem
                ? `✓ En carrito (${cartItem.quantity}) — Agregar ${qty} más`
                : `🛒 Agregar ${qty} al carrito`}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
