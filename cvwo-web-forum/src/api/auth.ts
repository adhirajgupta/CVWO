import { request } from './client'

export type User = {
  userId: string
  username: string
  createdAt?: string
}

export const USER_KEY = 'cvwo_user'
const SEEN_KEY = 'cvwo_topic_welcome_seen'

export async function signup(username: string, password: string): Promise<User> {
  return request<User>('/signup', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })
}

export async function login(username: string, password: string): Promise<User> {
  return request<User>('/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })
}

export function storeUser(user: User) {
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  localStorage.setItem(SEEN_KEY, 'true')
}

export function getStoredUser(): User | null {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as User
  } catch {
    return null
  }
}

export function clearUser() {
  localStorage.removeItem(USER_KEY)
}

export function markWelcomeSeen() {
  localStorage.setItem(SEEN_KEY, 'true')
}

export function hasSeenWelcome() {
  return localStorage.getItem(SEEN_KEY) === 'true'
}

export function resetWelcomeSeen() {
  localStorage.removeItem(SEEN_KEY)
}
