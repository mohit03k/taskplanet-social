import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Post, User } from '../types'
import Avatar from './Avatar'
import Icon from './Icon'
import { timeAgo } from '../utils/time'

export default function Comments({ post, user, onAdd, onProfile, onLogin }: { post: Post; user: User | null; onAdd: (id: string, text: string) => void; onProfile: (user: User) => void; onLogin: () => void }) {
  const [text, setText] = useState('')
  const commentsCount = post.commentsCount ?? post.comments.length
  function submit(event: FormEvent) {
    event.preventDefault()
    if (!text.trim()) return
    onAdd(post.id, text.trim())
    setText('')
  }
  return (
    <section className="comments-panel card" aria-label="Comments">
      <div className="section-heading"><h2>Comments <span className="count-badge">{commentsCount}</span></h2><span className="muted">Oldest first</span></div>
      {post.comments.length === 0 && <p className="comments-empty">{commentsCount > 0 ? 'Existing comments haven’t been loaded yet.' : 'Start the conversation. Leave the first comment below.'}</p>}
      <div className="comment-list">{post.comments.map(comment => (
        <article className="comment-item" key={comment.id}>
          <button className="avatar-button" aria-label={`View ${comment.author.name}'s profile`} onClick={() => onProfile(comment.author)}><Avatar user={comment.author} size="small" /></button>
          <div className="comment-body"><div className="comment-heading"><button onClick={() => onProfile(comment.author)}>{comment.author.name}</button><time dateTime={new Date(comment.createdAt).toISOString()}>{timeAgo(comment.createdAt)}</time></div><p>{comment.text}</p></div>
        </article>
      ))}</div>
      {user ? <form className="comment-form" onSubmit={submit}><Avatar user={user} size="small" /><label className="sr-only" htmlFor="comment-text">Write a comment</label><input id="comment-text" placeholder="Write a thoughtful comment…" value={text} onChange={event => setText(event.target.value)} autoComplete="off" /><button className="icon-button send-comment" aria-label="Send comment" disabled={!text.trim()}><Icon name="send" size={19} /></button></form> : <p className="comments-login"><button onClick={onLogin}>Log in</button> to leave a comment.</p>}
    </section>
  )
}
