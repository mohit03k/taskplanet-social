import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, SubmitEvent } from 'react'
import type { User } from '../types'
import { uploadImage } from '../api/uploads'
import Avatar from './Avatar'
import Icon from './Icon'

type Props = { user: User; onPost: (text: string, imageUrl?: string) => Promise<void> }
type SelectedImage = { file: File; previewUrl: string; uploadedUrl?: string }

export default function Composer({ user, onPost }: Props) {
  const [text, setText] = useState('')
  const [image, setImage] = useState<SelectedImage | null>(null)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const canPost = Boolean(text.trim() || image) && !pending
  const previewUrl = image?.previewUrl

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  function chooseImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Choose a JPG, PNG, or WebP image.')
      return
    }
    if (file.size === 0 || file.size > 5 * 1024 * 1024) {
      setError('Choose a nonempty image up to 5 MB.')
      return
    }

    setImage({ file, previewUrl: URL.createObjectURL(file) })
    setError('')
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canPost) return
    setPending(true)
    setError('')

    try {
      let imageUrl = image?.uploadedUrl
      if (image && !imageUrl) {
        setUploading(true)
        const uploaded = await uploadImage(image.file)
        imageUrl = uploaded.imageUrl
        // Reuse the upload if saving the post fails and the user retries.
        setImage({ ...image, uploadedUrl: imageUrl })
        setUploading(false)
      }

      await onPost(text.trim(), imageUrl)
      setText('')
      setImage(null)
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not publish your post. Please try again.')
    } finally {
      setUploading(false)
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
      <p id="post-hint" className="composer-hint">Share text, a photo, or both. JPG, PNG, or WebP, up to 5 MB.</p>
      {image && (
        <>
          <div className="image-preview"><img src={image.previewUrl} alt="Selected photo preview" /><button className="icon-button" type="button" disabled={pending} aria-label="Remove photo" onClick={() => setImage(null)}><Icon name="close" size={16} /></button></div>
          <p className="selected-image-name">{image.file.name} · {Math.max(1, Math.round(image.file.size / 1024))} KB</p>
        </>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}
      {pending && <p className="composer-hint" role="status">{uploading ? 'Uploading your photo…' : 'Publishing your post…'}</p>}
      <div className="composer-footer">
        <div className="composer-tools">
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseImage} disabled={pending} hidden aria-label="Choose a photo" />
          <button type="button" className="photo-button" disabled={pending} onClick={() => fileInput.current?.click()}><Icon name="image" size={19} />{image ? 'Change photo' : 'Add photo'}</button>
          <span className="tool-divider" />
          <button type="button" className="icon-button" disabled={pending} aria-label="Add a smile emoji" onClick={() => { setText(value => value + ' 😊'); document.getElementById('post-text')?.focus() }}><Icon name="smile" /></button>
        </div>
        <button className="button primary" disabled={!canPost}>{uploading ? 'Uploading…' : pending ? 'Publishing…' : 'Publish post'}<Icon name="send" size={16} /></button>
      </div>
    </form>
  )
}
