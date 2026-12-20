import { useState } from 'react'
import type { SubmitEvent } from 'react'
import type { User } from '../types'
import Avatar from './Avatar'
import Icon from './Icon'

type Props = { user: User; onPost: (text: string, imageUrl?: string) => Promise<void> }

export default function Composer({ user, onPost }: Props) {
  const [text, setText] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [showImageInput, setShowImageInput] = useState(false)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const canPost = Boolean(text.trim() || imageUrl.trim()) && !pending

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canPost) return
    setPending(true)
    setError('')

    try {
      await onPost(text.trim(), imageUrl.trim() || undefined)
      setText('')
      setImageUrl('')
      setShowImageInput(false)
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not publish your post. Please try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="composer card" onSubmit={submit} aria-busy={pending}>
      <div className="composer-heading">
        <div className="composer-author"><Avatar user={user} /><div><h2>Create a post</h2><span>Share with the community</span></div></div>
        <span className="composer-public"><Icon name="globe" size={13} />Public</span>
      </div>
      <div className="composer-input"><label className="sr-only" htmlFor="post-text">Post text</label><textarea id="post-text" aria-describedby="post-hint" placeholder={`What’s on your mind, ${user.name.split(' ')[0]}?`} value={text} onChange={event => setText(event.target.value)} rows={2} disabled={pending} /></div>
      <p id="post-hint" className="composer-hint">Share text, an image URL, or both.</p>
      {showImageInput && (
        <div className="image-url-field">
          <label htmlFor="post-image-url">Image URL</label>
          <div><input id="post-image-url" type="url" placeholder="https://example.com/photo.jpg" value={imageUrl} onChange={event => setImageUrl(event.target.value)} disabled={pending} aria-describedby="image-url-hint" /><button className="icon-button" type="button" disabled={pending} aria-label="Remove image URL" onClick={() => { setImageUrl(''); setShowImageInput(false) }}><Icon name="close" size={16} /></button></div>
          <p id="image-url-hint">Use a public link to an image.</p>
        </div>
      )}
      {/^https?:\/\//i.test(imageUrl.trim()) && <div className="image-preview"><img src={imageUrl.trim()} alt="Selected image preview" /></div>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="composer-footer">
        <div className="composer-tools"><button type="button" className="photo-button" disabled={pending} aria-expanded={showImageInput} aria-controls="post-image-url" onClick={() => setShowImageInput(value => !value)}><Icon name="image" size={19} />Image URL</button><span className="tool-divider" /><button type="button" className="icon-button" disabled={pending} aria-label="Add a smile emoji" onClick={() => { setText(value => value + ' 😊'); document.getElementById('post-text')?.focus() }}><Icon name="smile" /></button></div>
        <button className="button primary" disabled={!canPost}>{pending ? 'Publishing…' : 'Publish post'}<Icon name="send" size={16} /></button>
      </div>
    </form>
  )
}
