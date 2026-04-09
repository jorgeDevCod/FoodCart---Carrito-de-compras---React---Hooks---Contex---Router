import styles from './QtyControl.module.css'

interface Props {
  value:    number
  onChange: (newValue: number) => void
  min?:     number
  max?:     number
  small?:   boolean  // versión compacta para el carrito
}

export function QtyControl({ value, onChange, min = 1, max = 99, small = false }: Props) {
  return (
    <div className={`${styles.control} ${small ? styles.small : ''}`}>
      <button
        className={styles.btn}
        onClick={() => onChange(Math.max(min, value - 1))}
        aria-label="Disminuir cantidad"
      >
        −
      </button>
      <div className={styles.display}>{value}</div>
      <button
        className={styles.btn}
        onClick={() => onChange(Math.min(max, value + 1))}
        aria-label="Aumentar cantidad"
      >
        +
      </button>
    </div>
  )
}
