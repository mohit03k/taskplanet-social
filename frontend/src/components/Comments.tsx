import { useState } from 'react'
import type { SubmitEvent } from 'react'
import type { Post, User } from '../types'
import Avatar from './Avatar'
import Icon from './Icon'
import { timeAgo } from '../utils/time'

type Props = {
  post: Post
  user: User | null
  onAdd: (id: string, text: string) => Promise<void>
  onProfile: (user: User) => void
  onLogin: () => void
  loading: boolean
  loadError: string
  hasMore: boolean
  onLoadMore: () => void
}

export default function Comments({ post, user, onAdd, onProfile, onLogin, loading, loadError, hasMore, onLoadMore }: Props) {
  const [text, setText] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const commentsCount = post.commentsCount ?? post.comments.length

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!text.trim() || pending) return
    setPending(true)
    setError('')

    try {
      await onAdd(post.id, text.trim())
      setText('')
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not add your comment. Please try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="comments-panel card" aria-label="Comments">
      <div className="section-heading"><h2>Comments <span className="count-badge">{commentsCount}</span></h2><span className="muted">Oldest first</span></div>
      {loading && !hasMore && <p className="comments-empty" role="status">Loading comments…</p>}
      {commentsCount === 0 && !loading && !loadError && <p className="comments-empty">Start the conversation. Leave the first comment below.</p>}
      <div className="comment-list">{post.comments.map(comment => (
        <article className="comment-item" key={comment.id}>
          <button className="avatar-button" aria-label={`View ${comment.author.name}'s profile`} onClick={() => onProfile(comment.author)}><Avatar user={comment.author} size="small" /></button>
          <div className="comment-body"><div className="comment-heading"><button onClick={() => onProfile(comment.author)}>{comment.author.name}</button><time dateTime={new Date(comment.createdAt).toISOString()}>{timeAgo(comment.createdAt)}</time></div><p>{comment.text}</p></div>
        </article>
      ))}</div>
      {loadError && <div className="feed-error" role="alert"><p>{loadError}</p><button type="button" disabled={loading} onClick={onLoadMore}>{loading ? 'Retrying…' : 'Try again'}</button></div>}
      {hasMore && !loadError && <button type="button" className="load-more" disabled={loading} onClick={onLoadMore}>{loading ? 'Loading…' : 'Show more comments'}</button>}
      {error && <p id="comment-error" className="form-error" role="alert">{error}</p>}
      {user ? <form className="comment-form" onSubmit={submit} aria-busy={pending}><Avatar user={user} size="small" /><label className="sr-only" htmlFor="comment-text">Write a comment</label><input id="comment-text" placeholder="Write a thoughtful comment…" value={text} onChange={event => setText(event.target.value)} autoComplete="off" disabled={pending} aria-describedby={error ? 'comment-error' : undefined} /><button className="icon-button send-comment" aria-label={pending ? 'Sending comment' : 'Send comment'} disabled={pending || !text.trim()}><Icon name="send" size={19} /></button></form> : <p className="comments-login"><button onClick={onLogin}>Log in</button> to leave a comment.</p>}
    </section>
  )
}
