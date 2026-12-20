import { TOKEN_KEY } from './auth'

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')

export async function uploadImage(file: File) {
  const token = localStorage.getItem(TOKEN_KEY)
  if (!token) throw new Error('Please log in to upload a photo.')

  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Choose a JPG, PNG, or WebP image.')
  }
  if (file.size === 0 || file.size > 5 * 1024 * 1024) {
    throw new Error('Choose a nonempty image up to 5 MB.')
  }

  const formData = new FormData()
  formData.append('image', file)

  let response: Response
  try {
    response = await fetch(`${API_URL}/uploads/image`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    })
  } catch (error) {
    throw new Error('Cannot upload your photo. Check your connection and try again.', { cause: error })
  }

  if (response.status === 401) throw new Error('Your session expired. Please log in again.')

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(typeof data?.message === 'string' ? data.message : 'Could not upload your photo. Please try again.')
  }
  if (typeof data?.imageUrl !== 'string' || !data.imageUrl.startsWith('https://') || typeof data?.publicId !== 'string') {
    throw new Error('The server returned an unexpected upload response. Please try again.')
  }

  const imageUrl: string = data.imageUrl
  return { imageUrl }
}
