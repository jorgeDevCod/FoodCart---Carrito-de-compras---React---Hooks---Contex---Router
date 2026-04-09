// ---- Producto crudo que devuelve Open Food Facts ----
export interface RawProduct {
  code: string
  product_name: string
  brands?: string
  categories?: string
  image_url?: string
  image_small_url?: string
  image_front_url?: string
  image_front_small_url?: string
  nutriscore_grade?: string
  ingredients_text?: string
}

// ---- Respuesta de la API de búsqueda ----
export interface SearchResponse {
  products: RawProduct[]
  count: number
  page: number
}

// ---- Respuesta de la API de detalle de producto ----
export interface ProductDetailResponse {
  product: RawProduct
  status: number
}

// ---- Ítem normalizado que usamos en la app ----
// Es una versión simplificada del RawProduct, con datos
// que sí necesitamos (y sin los que no usamos)
export interface Product {
  id: string        // = code del barcode
  name: string
  brand: string
  price: number     // precio simulado
  image: string
  category: string
  nutriscore?: string
}

// ---- Ítem en el carrito ----
export interface CartItem extends Product {
  quantity: number
}

// ---- Estado global del carrito ----
export interface CartState {
  items: CartItem[]
}

// ---- Acciones del reducer del carrito ----
export type CartAction =
  | { type: 'ADD_ITEM';    payload: Product }
  | { type: 'REMOVE_ITEM'; payload: { id: string } }
  | { type: 'UPDATE_QTY';  payload: { id: string; quantity: number } }
  | { type: 'CLEAR_CART' }

// ---- Valor que expone el CartContext ----
export interface CartContextValue extends CartState {
  totalItems: number
  totalPrice: number
  addItem:    (product: Product) => void
  removeItem: (id: string) => void
  updateQty:  (id: string, quantity: number) => void
  clearCart:  () => void
}

// ---- Campos del formulario de checkout ----
export interface CheckoutFields {
  name:       string
  email:      string
  phone:      string
  address:    string
  city:       string
  zip:        string
  cardNumber: string
  cardName:   string
  expiry:     string
  cvv:        string
}

// ---- Estado del formulario de checkout ----
export interface FormState {
  fields:  CheckoutFields
  errors:  Partial<Record<keyof CheckoutFields, string>>
  loading: boolean
  success: boolean
  orderId: string | null
}

// ---- Acciones del reducer del formulario ----
export type FormAction =
  | { type: 'SET_FIELD';   field: keyof CheckoutFields; value: string }
  | { type: 'SET_ERRORS';  errors: Partial<Record<keyof CheckoutFields, string>> }
  | { type: 'SET_LOADING'; value: boolean }
  | { type: 'SET_SUCCESS'; orderId: string }
