import { marked } from 'marked'

export function renderMarkdown(text: string | undefined | null): string {
  if (!text || !text.trim()) return ''
  return marked.parse(text)
}
