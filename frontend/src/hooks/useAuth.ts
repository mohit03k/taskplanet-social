import { useEffect, useState } from 'react'
import { getCurrentUser, login, TOKEN_KEY } from '../api/auth'
import type { AuthUser, LoginDetails } from '../api/auth'

export default function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [restoring, setRestoring] = useState(() => typeof window !== 'undefined' && Boolean(sessionStorage.getItem(TOKEN_KEY)))
  const [sessionError, setSessionError] = useState('')

  useEffect(() => {
    if (!sessionStorage.getItem(TOKEN_KEY)) return
    const controller = new AbortController()

    async function restoreSession() {
      try {
        const user = await getCurrentUser(controller.signal)
        if (controller.signal.aborted) return

        if (user) {
          setUser(user)
        } else {
          sessionStorage.removeItem(TOKEN_KEY)
          setSessionError('Your session expired. Please log in again.')
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setSessionError(error instanceof Error ? error.message : 'Could not restore your session. Please try again.')
        }
      } finally {
        if (!controller.signal.aborted) setRestoring(false)
      }
    }

    void restoreSession()

    return () => controller.abort()
  }, [])

  async function signIn(details: LoginDetails) {
    const { token, user } = await login(details)
    sessionStorage.setItem(TOKEN_KEY, token)
    setUser(user)
    setSessionError('')
  }

  function signOut() {
    sessionStorage.removeItem(TOKEN_KEY)
    setUser(null)
    setSessionError('')
  }

  return { user, restoring, sessionError, signIn, signOut }
}
