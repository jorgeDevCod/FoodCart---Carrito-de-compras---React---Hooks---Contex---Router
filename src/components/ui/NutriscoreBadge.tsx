import styles from './NutriscoreBadge.module.css'

interface Props {
  grade?: string
}

const GRADE_LABELS: Record<string, string> = {
  a: 'A', b: 'B', c: 'C', d: 'D', e: 'E',
}

export function NutriscoreBadge({ grade }: Props) {
  if (!grade) return null
  const g = grade.toLowerCase()
  if (!GRADE_LABELS[g]) return null

  return (
    <div className={styles.wrap}>
      <span className={`${styles.badge} ${styles[`grade_${g}`]}`}>
        {GRADE_LABELS[g]}
      </span>
      <span className={styles.label}>Nutriscore</span>
    </div>
  )
}
