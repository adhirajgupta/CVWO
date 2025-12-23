export type Draft = {
  id: string
  title: string
  excerpt: string
  updatedAt: string
}

export const drafts: Draft[] = [
  {
    id: 'd1',
    title: 'Caching guide for large images',
    excerpt: 'A quick note on using CDN rules and cache busting for assets.',
    updatedAt: 'Jan 15, 2025',
  },
  {
    id: 'd2',
    title: 'API pagination patterns',
    excerpt: 'Cursor vs offset approaches with pros and cons for our stack.',
    updatedAt: 'Jan 13, 2025',
  },
  {
    id: 'd3',
    title: 'Dark mode accessibility checklist',
    excerpt: 'Notes on contrast, focus rings, and reduced motion defaults.',
    updatedAt: 'Jan 12, 2025',
  },
]
