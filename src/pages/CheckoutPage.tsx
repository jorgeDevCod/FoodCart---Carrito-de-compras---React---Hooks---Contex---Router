import { useReducer, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { OrderSummary } from '../components/cart/OrderSummary'
import { formReducer, initialFormState, validateFields } from './formReducer'
import { formatCardNumber, formatExpiry, generateOrderId } from '../utils/'
import type { CheckoutFields } from '../types/index'
import styles from './CheckoutPage.module.css'

export function CheckoutPage() {
  const { items, clearCart } = useCart()
  const navigate = useNavigate()
  const [{ fields, errors, loading, success, orderId }, dispatch] =
    useReducer(formReducer, initialFormState)

  // Si el carrito se vacía (y no es porque acabamos de comprar), redirigir
  useEffect(() => {
    if (items.length === 0 && !success) navigate('/cart')
  }, [items, success, navigate])

  const setField = (field: keyof CheckoutFields, value: string) =>
    dispatch({ type: 'SET_FIELD', field, value })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validateFields(fields)

    if (Object.keys(errs).length > 0) {
      dispatch({ type: 'SET_ERRORS', errors: errs })
      return
    }

    dispatch({ type: 'SET_LOADING', value: true })
    // Simulamos latencia de red (2 s)
    await new Promise((res) => setTimeout(res, 2000))

    dispatch({ type: 'SET_SUCCESS', orderId: generateOrderId() })
    clearCart()
  }

  /* ---- Modal de éxito ---- */
  if (success) {
    return (
      <div className={styles.modalOverlay}>
        <div className={styles.modal}>
          <div className={styles.modalIcon}>🎉</div>
          <h2 className={styles.modalTitle}>¡Pedido realizado!</h2>
          <p className={styles.modalText}>
            Gracias por tu compra. Recibirás un email de confirmación.
          </p>
          <div className={styles.orderId}>{orderId}</div>
          <p className={styles.modalHint}>Guarda este número de pedido para seguimiento</p>
          <div className={styles.modalActions}>
            <Link to="/" className="btn-primary">🏠 Ir al inicio</Link>
            <Link to="/products" className="btn-secondary">Seguir comprando</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`${styles.page} container`}>
      <h2 className={styles.title}>Finalizar compra</h2>

      <form onSubmit={handleSubmit}>
        <div className={styles.layout}>
          {/* ---- Formularios ---- */}
          <div>
            {/* Datos personales */}
            <FormSection title="👤 Datos personales">
              <div className={styles.formGrid}>
                <Field label="Nombre completo" id="name" full
                  value={fields.name} error={errors.name}
                  placeholder="Ana García"
                  onChange={(v) => setField('name', v)} />
                <Field label="Email" id="email" type="email"
                  value={fields.email} error={errors.email}
                  placeholder="ana@ejemplo.com"
                  onChange={(v) => setField('email', v)} />
                <Field label="Teléfono" id="phone"
                  value={fields.phone} error={errors.phone}
                  placeholder="+51 999 999 999"
                  onChange={(v) => setField('phone', v)} />
              </div>
            </FormSection>

            {/* Dirección */}
            <FormSection title="📍 Dirección de envío">
              <div className={styles.formGrid}>
                <Field label="Dirección" id="address" full
                  value={fields.address} error={errors.address}
                  placeholder="Av. Ejemplo 123, Dpto 4B"
                  onChange={(v) => setField('address', v)} />
                <Field label="Ciudad" id="city"
                  value={fields.city} error={errors.city}
                  placeholder="Lima"
                  onChange={(v) => setField('city', v)} />
                <Field label="Código postal" id="zip"
                  value={fields.zip} error={errors.zip}
                  placeholder="15001"
                  onChange={(v) => setField('zip', v)} />
              </div>
            </FormSection>

            {/* Pago */}
            <FormSection title="💳 Datos de pago">
              <div className={styles.cardIcons}>
                {['VISA', 'MC', 'AMEX'].map((c) => (
                  <span key={c} className={styles.cardIcon}>{c}</span>
                ))}
              </div>
              <div className={styles.formGrid}>
                <Field label="Número de tarjeta" id="cardNumber" full
                  value={fields.cardNumber} error={errors.cardNumber}
                  placeholder="1234 5678 9012 3456" maxLength={19}
                  onChange={(v) => setField('cardNumber', formatCardNumber(v))} />
                <Field label="Nombre en la tarjeta" id="cardName" full
                  value={fields.cardName} error={errors.cardName}
                  placeholder="ANA GARCIA"
                  onChange={(v) => setField('cardName', v.toUpperCase())} />
                <Field label="Vencimiento" id="expiry"
                  value={fields.expiry} error={errors.expiry}
                  placeholder="MM/AA" maxLength={5}
                  onChange={(v) => setField('expiry', formatExpiry(v))} />
                <Field label="CVV" id="cvv"
                  value={fields.cvv} error={errors.cvv}
                  placeholder="123" maxLength={4}
                  onChange={(v) => setField('cvv', v.replace(/\D/g, '').slice(0, 4))} />
              </div>
            </FormSection>
          </div>

          {/* ---- Resumen ---- */}
          <OrderSummary>
            <button
              type="submit"
              className={styles.payBtn}
              disabled={loading}
            >
              {loading ? (
                <><span className={styles.spinner} /> Procesando…</>
              ) : (
                `🔒 Confirmar pedido`
              )}
            </button>
            <p className={styles.securityNote}>🔒 Pago 100% seguro y encriptado</p>
          </OrderSummary>
        </div>
      </form>
    </div>
  )
}

/* ---- Sub-componentes locales (solo usados aquí) ---- */

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className={styles.section}>
      <h3 className={styles.sectionTitle}>{title}</h3>
      {children}
    </div>
  )
}

interface FieldProps {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  error?: string
  placeholder?: string
  type?: string
  full?: boolean
  maxLength?: number
}

function Field({ id, label, value, onChange, error, placeholder, type = 'text', full = false, maxLength }: FieldProps) {
  return (
    <div className={`${styles.fieldGroup} ${full ? styles.fieldFull : ''}`}>
      <label className={styles.fieldLabel} htmlFor={id}>{label}</label>
      <input
        id={id}
        className={`${styles.fieldInput} ${error ? styles.fieldError : ''}`}
        type={type}
        placeholder={placeholder}
        value={value}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
      />
      {error && <span className={styles.fieldErrMsg}>{error}</span>}
    </div>
  )
}
