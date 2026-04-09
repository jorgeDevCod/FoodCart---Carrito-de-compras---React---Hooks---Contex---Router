import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ProductCard } from '../components/products/ProductCard'
import { SkeletonCard } from '../components/ui/SkeletonCard'
import useFetch from '../hooks/useFetch'
import { buildSearchUrl, getSimulatedPrice } from '../utils/index'
import type { SearchResponse } from '../types/index'
import styles from './ProductsPage.module.css'

const CATEGORIES = ['Bio', 'Organic', 'Gluten', 'Vegan', 'Dairy'] as const
type SortKey = 'relevance' | 'price-asc' | 'price-desc' | 'nutri'
const NUTRI_ORDER: Record<string, number> = { a: 1, b: 2, c: 3, d: 4, e: 5 }


export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  // Estado local: lo que el usuario escribe (no committeado aún)
  const [inputValue, setInputValue] = useState(searchParams.get('q') || 'chocolate')
  const [activeCategory, setActiveCategory] = useState(searchParams.get('cat') || '')
  const [sortBy, setSortBy] = useState<SortKey>('relevance')

  // La query "real" viene de la URL — única fuente de verdad
  const query = searchParams.get('q') || 'chocolate'
  const apiUrl = buildSearchUrl(query)

  const { data, loading, error } = useFetch<SearchResponse>(apiUrl)

  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearchParams({ q: inputValue.trim() })
    }, 500)

    return () => clearTimeout(timeout)
  }, [inputValue])


  // useMemo: solo recalcular cuando cambian data, filtro o sort
  const filteredProducts = useMemo(() => {
    if (!data?.products) return []

    let list = data.products.filter((p) => Boolean(p.product_name))

    if (activeCategory) {
      list = list.filter((p) =>
        p.categories?.toLowerCase().includes(activeCategory.toLowerCase())
      )
    }

    switch (sortBy) {
      case 'price-asc':
        return [...list].sort((a, b) => getSimulatedPrice(a.code) - getSimulatedPrice(b.code))
      case 'price-desc':
        return [...list].sort((a, b) => getSimulatedPrice(b.code) - getSimulatedPrice(a.code))
      case 'nutri':
        return [...list].sort(
          (a, b) =>
            (NUTRI_ORDER[a.nutriscore_grade?.toLowerCase() ?? ''] ?? 6) -
            (NUTRI_ORDER[b.nutriscore_grade?.toLowerCase() ?? ''] ?? 6)
        )
      default:
        return list
    }
  }, [data, activeCategory, sortBy])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputValue.trim()) return
    setSearchParams({ q: inputValue.trim() })
    setActiveCategory('')
  }

  const toggleCategory = (cat: string) =>
    setActiveCategory((prev) => (prev === cat ? '' : cat))

  return (
    <div className={`${styles.page} container`}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <h2 className={styles.pageTitle}>🛒 Productos</h2>

        {/* Buscador */}
        <form onSubmit={handleSearch} className={styles.searchForm}>
          <div className={styles.searchBar}>
            <span className={styles.searchIcon}>🔍</span>
            <input
              className={styles.searchInput}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Buscar productos, marcas..."
            />
            <button type="submit" className={styles.searchBtn}>
              Buscar
            </button>
          </div>
        </form>

        {/* Filtros + Sort */}
        <div className={styles.filtersRow}>
          <button
            className={`${styles.chip} ${activeCategory === '' ? styles.chipActive : ''}`}
            onClick={() => setActiveCategory('')}
          >
            Todos
          </button>

          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`${styles.chip} ${activeCategory === cat ? styles.chipActive : ''}`}
              onClick={() => toggleCategory(cat)}
            >
              {cat}
            </button>
          ))}

          <select
            className={styles.sortSelect}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
          >
            <option value="relevance">Relevancia</option>
            <option value="price-asc">Precio: menor a mayor</option>
            <option value="price-desc">Precio: mayor a menor</option>
            <option value="nutri">Mejor Nutriscore</option>
          </select>
        </div>

        {!loading && !error && (
          <p className={styles.resultsCount}>
            {filteredProducts.length} productos encontrados para{' '}
            <strong>"{query}"</strong>
          </p>
        )}
      </div>

      {/* Loading: Skeleton grid */}
      {loading && (
        <div className={styles.grid}>
          {Array.from({ length: 12 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className={styles.errorBox}>
          <h3>⚠️ Error al cargar productos</h3>
          <p>{error}</p>
          <button
            className="btn-primary"
            style={{ marginTop: 16 }}
            onClick={() => window.location.reload()}
          >
            Reintentar
          </button>
        </div>
      )}

      {/* Vacío */}
      {!loading && !error && filteredProducts.length === 0 && (
        <div className={styles.emptyBox}>
          <div className={styles.emptyIcon}>🕵️</div>
          <h3>No se encontraron productos</h3>
          <p>Intenta con otro término de búsqueda</p>
        </div>
      )}

      {/* Grid */}
      {!loading && !error && filteredProducts.length > 0 && (
        <div className={styles.grid}>
          {filteredProducts.map((product) => (
            <ProductCard key={product.code} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
