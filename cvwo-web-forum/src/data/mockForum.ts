export type Topic = {
  id: string
  title: string
  description: string
  postsCount: number
}

export type Post = {
  id: string
  topicId: string
  title: string
  excerpt: string
  content: string
  author: string
  authorAvatar: string
  date: string
  views: number
  commentsCount: number
  likes: number
}

export type Comment = {
  id: string
  postId: string
  author: string
  avatar: string
  content: string
  date: string
  parentId?: string
}

export const topics: Topic[] = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    description: 'Guides for new members, onboarding tips, and first steps.',
    postsCount: 5247,
  },
  {
    id: 'product-updates',
    title: 'Product Updates',
    description: 'Latest releases, changelogs, and feature highlights.',
    postsCount: 1842,
  },
  {
    id: 'troubleshooting',
    title: 'Troubleshooting',
    description: 'Fix common issues with community-sourced solutions.',
    postsCount: 3269,
  },
  {
    id: 'integrations',
    title: 'Integrations',
    description: 'APIs, webhooks, and third-party service connections.',
    postsCount: 1674,
  },
  {
    id: 'design-ux',
    title: 'Design & UX',
    description: 'Share feedback on UI, accessibility, and design patterns.',
    postsCount: 987,
  },
  {
    id: 'community-lounge',
    title: 'Community Lounge',
    description: 'Open discussion, wins, and community showcases.',
    postsCount: 2110,
  },
]

export const posts: Post[] = [
  {
    id: 'p1',
    topicId: 'getting-started',
    title: 'Setting up your first project',
    excerpt: 'Follow these steps to configure your environment and ship quickly.',
    content:
      'Here is a concise walkthrough to set up your first project. Start by installing dependencies, configuring your environment variables, and running initial smoke tests. If you run into issues, check the troubleshooting guide linked at the end of this post.',
    author: 'Alex Kim',
    authorAvatar: 'AK',
    date: 'Jan 14, 2025',
    views: 1240,
    commentsCount: 14,
    likes: 56,
  },
  {
    id: 'p2',
    topicId: 'getting-started',
    title: 'Best practices for onboarding new team members',
    excerpt: 'A lightweight checklist to get new teammates productive.',
    content:
      'Onboarding should be simple. Share a starter doc, point to the style guide, and pair-program on a real ticket. Also, give them access to monitoring dashboards on day one so they can see how things work in production.',
    author: 'Jamie Lee',
    authorAvatar: 'JL',
    date: 'Jan 12, 2025',
    views: 880,
    commentsCount: 9,
    likes: 31,
  },
  {
    id: 'p3',
    topicId: 'troubleshooting',
    title: 'Fixing webhook signature errors',
    excerpt: 'Most issues come from clock drift or missing headers.',
    content:
      'If you see signature mismatches, verify that your server clock is in sync and that you are passing the raw request body to the verifier. Rotate the secret if you suspect it was exposed. Additional logging around header parsing usually helps isolate the culprit.',
    author: 'Priya N',
    authorAvatar: 'PN',
    date: 'Jan 10, 2025',
    views: 1420,
    commentsCount: 22,
    likes: 64,
  },
  {
    id: 'p4',
    topicId: 'integrations',
    title: 'Connecting to third-party analytics',
    excerpt: 'A short guide on adding analytics without heavy code.',
    content:
      'To connect analytics, start with the lightweight SDK. Use environment flags to toggle providers, and ensure you mask PII before sending events. For SPA routing, hook into the navigation events to track page views.',
    author: 'Morgan D',
    authorAvatar: 'MD',
    date: 'Jan 8, 2025',
    views: 640,
    commentsCount: 5,
    likes: 18,
  },
]

export const comments: Comment[] = [
  {
    id: 'c1',
    postId: 'p1',
    author: 'Taylor',
    avatar: 'T',
    content: 'This was super helpful - especially the env setup tips.',
    date: 'Jan 14, 2025',
  },
  {
    id: 'c2',
    postId: 'p1',
    author: 'Devon',
    avatar: 'D',
    content: 'Can you share more on the smoke tests you run?',
    date: 'Jan 14, 2025',
  },
  {
    id: 'c3',
    postId: 'p1',
    parentId: 'c2',
    author: 'Alex Kim',
    avatar: 'AK',
    content: 'We run lint, typecheck, and a small integration suite on PRs.',
    date: 'Jan 15, 2025',
  },
  {
    id: 'c4',
    postId: 'p3',
    author: 'Samira',
    avatar: 'S',
    content: 'Clock drift was the culprit for us - NTP fixed it.',
    date: 'Jan 11, 2025',
  },
  {
    id: 'c5',
    postId: 'p3',
    author: 'Lee',
    avatar: 'L',
    content: 'Adding request logging around the signature verifier helped too.',
    date: 'Jan 11, 2025',
  },
  {
    id: 'c6',
    postId: 'p3',
    parentId: 'c5',
    author: 'Priya N',
    avatar: 'PN',
    content: 'Great callout - updated the guide to mention this.',
    date: 'Jan 12, 2025',
  },
]
