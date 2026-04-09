import type { FormState, FormAction, CheckoutFields } from '../types/index'

export const initialFormState: FormState = {
  fields: {
    name: '', email: '', phone: '',
    address: '', city: '', zip: '',
    cardNumber: '', cardName: '', expiry: '', cvv: '',
  },
  errors:  {},
  loading: false,
  success: false,
  orderId: null,
}

export function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case 'SET_FIELD':
      return {
        ...state,
        fields: { ...state.fields, [action.field]: action.value },
        // Limpiar el error de ese campo al editar
        errors: { ...state.errors, [action.field]: undefined },
      }
    case 'SET_ERRORS':
      return { ...state, errors: action.errors }
    case 'SET_LOADING':
      return { ...state, loading: action.value }
    case 'SET_SUCCESS':
      return { ...state, success: true, orderId: action.orderId }
    default:
      return state
  }
}

/** Valida todos los campos y retorna un objeto de errores */
export function validateFields(
  fields: CheckoutFields
): Partial<Record<keyof CheckoutFields, string>> {
  const errs: Partial<Record<keyof CheckoutFields, string>> = {}

  if (!fields.name.trim())            errs.name       = 'Nombre requerido'
  if (!fields.email.includes('@'))    errs.email      = 'Email inválido'
  if (fields.phone.length < 9)        errs.phone      = 'Teléfono inválido'
  if (!fields.address.trim())         errs.address    = 'Dirección requerida'
  if (!fields.city.trim())            errs.city       = 'Ciudad requerida'
  if (!fields.zip.trim())             errs.zip        = 'Código postal requerido'

  const cleanCard = fields.cardNumber.replace(/\s/g, '')
  if (cleanCard.length < 16)          errs.cardNumber = 'Número de tarjeta inválido'
  if (!fields.cardName.trim())        errs.cardName   = 'Nombre en tarjeta requerido'
  if (!/^\d{2}\/\d{2}$/.test(fields.expiry)) errs.expiry = 'Formato MM/AA'
  if (fields.cvv.length < 3)          errs.cvv        = 'CVV inválido'

  return errs
}
