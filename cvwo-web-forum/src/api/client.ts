const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

type ErrorResponse = { error?: string }

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  })

  if (!res.ok) {
    const message = await readError(res)
    throw new Error(message ?? `Request failed: ${res.status}`)
  }

  return (await res.json()) as T
}

async function readError(res: Response): Promise<string | null> {
  try {
    const data = (await res.json()) as ErrorResponse
    return data.error ?? null
  } catch {
    return null
  }
}

export { API_BASE, request }
