import type { User } from '../types'

export default function Avatar({ user, size = 'medium' }: { user: User; size?: 'small' | 'medium' | 'large' }) {
  const initials = user.name.split(' ').map(word => word[0]).slice(0, 2).join('')
  return <span className={`avatar avatar-${user.color} avatar-${size}`} aria-hidden="true">{initials}</span>
}
