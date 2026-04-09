import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useMemo,
  useCallback,
  type ReactNode,
} from 'react'

import type { CartContextValue, CartItem, Product } from '../types/index'
import { cartReducer } from '../context/cartReducer'
import useLocalStorage from '../hooks/useLocalStorage'

const CartContext = createContext<CartContextValue>(null!)

// ---- Provider ----
export function CartProvider({ children }: { children: ReactNode }) {
  // Estado inicial desde localStorage (persiste entre sesiones)
  const [savedItems, setSavedItems] = useLocalStorage<CartItem[]>(
    'foodcart_items',
    []
  )

  const [state, dispatch] = useReducer(cartReducer, { items: savedItems })

  // Sincronizar carrito con localStorage en cada cambio
  useEffect(() => {
    setSavedItems(state.items)
  }, [state.items, setSavedItems])

  // Derivados: se recalculan solo cuando items cambia
  const cartStats = useMemo(() => ({
    totalItems: state.items.reduce((acc, item) => acc + item.quantity, 0),
    totalPrice: state.items.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0
    ),
  }), [state.items])

  // Acciones memorizadas: identidad estable entre renders
  const addItem = useCallback((product: Product) => {
    dispatch({ type: 'ADD_ITEM', payload: product })
  }, [])

  const removeItem = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: { id } })
  }, [])

  const updateQty = useCallback((id: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QTY', payload: { id, quantity } })
  }, [])

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' })
  }, [])

  const value: CartContextValue = {
    items: state.items,
    ...cartStats,
    addItem,
    removeItem,
    updateQty,
    clearCart,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart debe usarse dentro de <CartProvider>')
  }
  return context
}
