import { request } from './client'
import type { User } from './auth'

export type Topic = {
  id: string
  name: string
  description: string
  createdAt: string
  postsCount: number
  userId: string
  authorName: string
}

export type PostSummary = {
  id: string
  topicId: string
  heading: string
  excerpt: string
  likeCount: number
  commentCount: number
  createdAt: string
  authorId: string
  authorName: string
  state: string
}

export type PostDetail = {
  id: string
  topicId: string
  heading: string
  content: string
  likeCount: number
  commentCount: number
  createdAt: string
  updatedAt: string
  authorId: string
  authorName: string
  state: string
}

export type Comment = {
  id: string
  postId: string
  userId: string
  author: string
  content: string
  createdAt: string
  parentId?: string | null
  postHeading?: string
}

export async function fetchTopics(params?: { limit?: number; offset?: number }): Promise<Topic[]> {
  const search = new URLSearchParams()
  if (params?.limit) search.set('limit', params.limit.toString())
  if (params?.offset) search.set('offset', params.offset.toString())
  const qs = search.toString()
  return request<Topic[]>(`/topics${qs ? `?${qs}` : ''}`)
}

export async function fetchTopic(topicId: string): Promise<Topic> {
  return request<Topic>(`/topics/${topicId}`)
}

export async function createTopic(payload: { name: string; description?: string; userId: string }): Promise<Topic> {
  return request<Topic>('/topics', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function fetchPostsByTopic(
  topicId: string,
  params?: { limit?: number; offset?: number },
): Promise<PostSummary[]> {
  const search = new URLSearchParams()
  if (params?.limit) search.set('limit', params.limit.toString())
  if (params?.offset) search.set('offset', params.offset.toString())
  const qs = search.toString()
  return request<PostSummary[]>(`/topics/${topicId}/posts${qs ? `?${qs}` : ''}`)
}

export async function fetchPost(postId: string): Promise<PostDetail> {
  return request<PostDetail>(`/posts/${postId}`)
}

export async function updatePost(payload: {
  postId: string
  heading: string
  content: string
  publish: boolean
}): Promise<PostDetail> {
  return request<PostDetail>(`/posts/${payload.postId}`, {
    method: 'PUT',
    body: JSON.stringify({
      heading: payload.heading,
      content: payload.content,
      publish: payload.publish,
    }),
  })
}

export async function fetchMyPosts(userId: string, state?: 'PUBLISHED' | 'DRAFT' | 'ALL'): Promise<PostSummary[]> {
  const params = new URLSearchParams({ userId })
  if (state) params.set('state', state)
  return request<PostSummary[]>(`/posts?${params.toString()}`)
}

export async function fetchComments(
  postId: string,
  params?: { limit?: number; offset?: number },
): Promise<Comment[]> {
  const search = new URLSearchParams()
  if (params?.limit) search.set('limit', params.limit.toString())
  if (params?.offset) search.set('offset', params.offset.toString())
  const qs = search.toString()
  return request<Comment[]>(`/posts/${postId}/comments${qs ? `?${qs}` : ''}`)
}

export async function fetchMyComments(userId: string): Promise<Comment[]> {
  return request<Comment[]>(`/comments?userId=${encodeURIComponent(userId)}`)
}

export async function addComment(
  postId: string,
  payload: { user: User; content: string; parentCommentId?: string | null },
): Promise<Comment> {
  return request<Comment>(`/posts/${postId}/comments`, {
    method: 'POST',
    body: JSON.stringify({
      userId: payload.user.userId,
      content: payload.content,
      parentCommentId: payload.parentCommentId ?? null,
    }),
  })
}

export async function createPost(payload: {
  topicId: string
  userId: string
  heading: string
  content: string
  publish: boolean
}): Promise<PostDetail> {
  return request<PostDetail>(`/topics/${payload.topicId}/posts`, {
    method: 'POST',
    body: JSON.stringify({
      userId: payload.userId,
      heading: payload.heading,
      content: payload.content,
      publish: payload.publish,
    }),
  })
}
