const palette = ['#0f766e', '#2563eb', '#f59e0b', '#8b5cf6', '#ec4899', '#22c55e', '#0ea5e9']

export function avatarColor(seed?: string | null): string {
  if (!seed) return palette[0]
  const code = seed.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  return palette[code % palette.length]
}
