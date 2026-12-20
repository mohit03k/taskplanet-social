const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')
export const TOKEN_KEY = 'taskplanet-token'

export type AuthUser = { id: string; username: string; email: string }
export type LoginDetails = { email: string; password: string }
export type SignupDetails = LoginDetails & { username: string }

export async function signup(details: SignupDetails) {
  let response: Response
  try {
    response = await fetch(`${API_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(details),
    })
  } catch (error) {
    throw new Error('Cannot reach the server. Check that the backend is running and try again.', { cause: error })
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(typeof data?.message === 'string' ? data.message : 'Could not create your account. Please try again.')
  }
  if (typeof data?.message !== 'string') {
    throw new Error('The server returned an unexpected signup response. Please try again.')
  }
  return data as { message: string }
}

export async function login(details: LoginDetails) {
  let response: Response
  try {
    response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(details),
    })
  } catch (error) {
    throw new Error('Cannot reach the server. Check that the backend is running and try again.', { cause: error })
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(typeof data?.message === 'string' ? data.message : 'Could not log in. Please try again.')
  }
  if (
    typeof data?.token !== 'string' || !data.token ||
    typeof data?.user?.id !== 'string' ||
    typeof data?.user?.username !== 'string' ||
    typeof data?.user?.email !== 'string'
  ) {
    throw new Error('The server returned an unexpected login response. Please try again.')
  }
  return data as { token: string; user: AuthUser }
}

export async function getCurrentUser(signal?: AbortSignal): Promise<AuthUser | null> {
  const token = sessionStorage.getItem(TOKEN_KEY)
  if (!token) return null

  let response: Response
  try {
    response = await fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      signal,
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new Error('Cannot reach the server. Check that the backend is running and try again.', { cause: error })
  }

  // A missing or expired session is handled by useAuth.
  if (response.status === 401) return null

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(typeof data?.message === 'string' ? data.message : 'Could not load your account. Please try again.')
  }
  if (
    typeof data?.user?.id !== 'string' ||
    typeof data?.user?.username !== 'string' ||
    typeof data?.user?.email !== 'string'
  ) {
    throw new Error('The server returned an unexpected account response. Please try again.')
  }
  return data.user as AuthUser
}
