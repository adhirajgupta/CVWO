export function formatDate(value: string | number | Date | null | undefined): string {
  const d = value instanceof Date ? value : value ? new Date(value) : null
  if (!d || Number.isNaN(d.getTime())) return ''
  const dd = `${d.getDate()}`.padStart(2, '0')
  const mm = `${d.getMonth() + 1}`.padStart(2, '0')
  const yyyy = d.getFullYear()
  return `${dd} / ${mm} / ${yyyy}`
}
