import { useState } from 'react'
import { timeAgo } from '../utils/time'
import type { Post, User } from '../types'
import Avatar from './Avatar'
import Icon from './Icon'

type Props = {
  post: Post
  userId: string
  onLike: (id: string) => Promise<void>
  onSave: (id: string) => void
  onComment: (id: string) => void
  onProfile: (user: User) => void
}

export default function PostCard({ post, userId, onLike, onSave, onComment, onProfile }: Props) {
  const [liking, setLiking] = useState(false)
  const [likeError, setLikeError] = useState('')
  const liked = post.likes.some(user => user.id === userId)
  const firstLiker = post.likes[0]
  const commentsCount = post.commentsCount ?? post.comments.length

  async function handleLike() {
    if (liking) return
    setLiking(true)
    setLikeError('')
    try {
      await onLike(post.id)
    } catch (error) {
      setLikeError(error instanceof Error ? error.message : 'Could not update your like. Please try again.')
    } finally {
      setLiking(false)
    }
  }

  return (
    <article className="post-card card">
      <header className="post-header">
        <button className="author-link" onClick={() => onProfile(post.author)}>
          <Avatar user={post.author} />
          <span className="author-copy">
            <strong>{post.author.name}</strong>
            <span className="post-meta"><span>@{post.author.handle}</span><span>·</span><time dateTime={new Date(post.createdAt).toISOString()}>{timeAgo(post.createdAt)}</time></span>
          </span>
        </button>
        <button className={`icon-button save-post${post.saved ? ' is-saved' : ''}`} aria-label={post.saved ? 'Unsave post' : 'Save post'} aria-pressed={post.saved} title={post.saved ? 'Unsave post' : 'Save post'} onClick={() => onSave(post.id)}><Icon name="bookmark" size={21} /></button>
      </header>
      <p className="post-text">{post.text}</p>
      {post.image && <img className="post-image" src={post.image} alt={`Image shared by ${post.author.name}`} loading="lazy" decoding="async" width={1000} height={520} />}
      <div className="post-counts">
        {firstLiker ? (
          <details className="likers">
            <summary aria-label={`View ${post.likes.length} ${post.likes.length === 1 ? 'person who liked' : 'people who liked'} this post`}>
              <span className="mini-heart"><Icon name="heart" size={12} /></span>
              <span>{post.likes.length === 1 ? firstLiker.name : `${firstLiker.name} and ${post.likes.length - 1} ${post.likes.length === 2 ? 'other' : 'others'}`}</span>
            </summary>
            <ul>{post.likes.map(user => <li key={user.id}><button onClick={() => onProfile(user)}><Avatar user={user} size="small" />{user.name}</button></li>)}</ul>
          </details>
        ) : <span>Be the first to like this</span>}
        <button className="text-button" onClick={() => onComment(post.id)}>{commentsCount} {commentsCount === 1 ? 'comment' : 'comments'}</button>
      </div>
      {likeError && <p className="form-error" role="alert">{likeError}</p>}
      <footer className="post-actions">
        <button className={liked ? 'is-liked' : ''} aria-pressed={liked} aria-busy={liking} disabled={liking} onClick={handleLike}><Icon name="heart" size={19} />{liking ? 'Updating…' : liked ? 'Liked' : 'Like'}<span className="action-count">{post.likes.length}</span></button>
        <button onClick={() => onComment(post.id)}><Icon name="comment" size={19} />Comment</button>
        <span className="post-public"><Icon name="globe" size={13} />Public post</span>
      </footer>
    </article>
  )
}
