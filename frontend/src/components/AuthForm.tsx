import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { signup } from '../api/auth'
import type { LoginDetails } from '../api/auth'
import Icon from './Icon'

type Props = { onLogin: (details: LoginDetails) => Promise<void> }

export default function AuthForm({ onLogin }: Props) {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const signingUp = mode === 'signup'

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError('')
    setMessage('')

    try {
      if (signingUp) {
        await signup({ username: username.trim(), email: email.trim(), password })
        setMode('login')
        setPassword('')
        setMessage('Account created. Log in to continue.')
      } else {
        await onLogin({ email: email.trim(), password })
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Something went wrong. Please try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="auth-card card">
      <span className="auth-symbol"><Icon name="planet" size={32} /></span>
      <h2>{signingUp ? 'Join the community' : 'Welcome back'}</h2>
      <p>{signingUp ? 'Create an account to start sharing.' : 'Log in to share a moment and join the conversation.'}</p>
      <form onSubmit={submit} aria-busy={pending}>
        <fieldset disabled={pending}>
          {signingUp && <label htmlFor="auth-username">Username<input id="auth-username" autoComplete="username" value={username} onChange={event => setUsername(event.target.value)} required pattern={'.*\\S.*'} /></label>}
          <label htmlFor="auth-email">Email<input id="auth-email" type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required /></label>
          <label htmlFor="auth-password">Password<input id="auth-password" type="password" autoComplete={signingUp ? 'new-password' : 'current-password'} value={password} onChange={event => setPassword(event.target.value)} required /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          {message && <p className="auth-success" role="status">{message}</p>}
          <button className="button primary" type="submit">{pending ? 'Please wait…' : signingUp ? 'Create account' : 'Log in'}</button>
        </fieldset>
      </form>
      <div className="auth-switch">{signingUp ? 'Already have an account?' : 'New to TaskPlanet?'} <button disabled={pending} onClick={() => { setMode(signingUp ? 'login' : 'signup'); setError(''); setMessage(''); setPassword('') }}>{signingUp ? 'Log in' : 'Create an account'}</button></div>
    </section>
  )
}
