import type { CartState, CartAction } from '../types/index'

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {

    case 'ADD_ITEM': {
      const existingIndex = state.items.findIndex(
        (item) => item.id === action.payload.id
      )

      if (existingIndex >= 0) {
        return {
          ...state,
          items: state.items.map((item, idx) =>
            idx === existingIndex
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        }
      }

      // No existe → agregar con quantity: 1
      return {
        ...state,
        items: [...state.items, { ...action.payload, quantity: 1 }],
      }
    }

    case 'REMOVE_ITEM':
      // filter() devuelve un array NUEVO sin el item eliminado
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload.id),
      }

    case 'UPDATE_QTY': {
      const { id, quantity } = action.payload

      // Si quantity llega a 0 o negativo → eliminar el item
      if (quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((item) => item.id !== id),
        }
      }

      return {
        ...state,
        items: state.items.map((item) =>
          item.id === id ? { ...item, quantity } : item
        ),
      }
    }

    case 'CLEAR_CART':
      return { ...state, items: [] }

    default:
      return state
  }
}
