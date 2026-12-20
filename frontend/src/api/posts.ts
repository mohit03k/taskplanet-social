import { TOKEN_KEY } from './auth'
import type { Comment, Post, User } from '../types'

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')

type CreatePostDetails = { text: string; imageUrl?: string }
type CreatedPost = {
  _id: string
  author: string
  text: string | null
  imageUrl: string | null
  createdAt: string
  likes: string[]
  comments: []
}

export async function createPost({ text, imageUrl }: CreatePostDetails) {
  const token = sessionStorage.getItem(TOKEN_KEY)
  if (!token) throw new Error('Please log in before creating a post.')

  const postText = text.trim()
  const postImage = imageUrl?.trim()
  if (!postText && !postImage) throw new Error('Add text or an image URL before publishing.')

  if (postImage) {
    let url: URL
    try {
      url = new URL(postImage)
    } catch {
      throw new Error('Enter a complete image URL starting with https:// or http://.')
    }
    if (!['https:', 'http:'].includes(url.protocol)) {
      throw new Error('The image URL must start with https:// or http://.')
    }
  }

  let response: Response
  try {
    response = await fetch(`${API_URL}/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ text: postText || undefined, imageUrl: postImage || undefined }),
    })
  } catch (error) {
    throw new Error('Cannot reach the server. Your draft is still here. Please try again.', { cause: error })
  }

  if (response.status === 401) {
    throw new Error('Your session expired. Please log in again before publishing.')
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(typeof data?.message === 'string' ? data.message : 'Could not publish your post. Please try again.')
  }

  // some checks
  const post = data?.post
  if (
    typeof post?._id !== 'string' ||
    typeof post?.author !== 'string' ||
    typeof post?.createdAt !== 'string' || !Number.isFinite(Date.parse(post.createdAt)) ||
    !(typeof post?.text === 'string' || post?.text === null) ||
    !(typeof post?.imageUrl === 'string' || post?.imageUrl === null) ||
    !Array.isArray(post?.likes) || !Array.isArray(post?.comments)
  ) {
    throw new Error('The server returned an unexpected post response. Check your post before publishing again.')
  }
  return post as CreatedPost
}

type FeedUser = { _id: string; username: string }
type FeedPost = {
  _id: string
  author: FeedUser | null
  text?: string | null
  imageUrl?: string | null
  createdAt: string
  likes: FeedUser[]
  commentsCount: number
}

function displayUser(user: FeedUser | null): User {
  return {
    id: user?._id ?? 'deleted-user',
    name: user?.username ?? 'Deleted user',
    handle: user?.username ?? 'deleted',
    bio: '',
    color: 'blue',
  }
}

export async function getPosts(page = 1, limit = 10, signal?: AbortSignal) {
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 50) {
    throw new Error('Choose a valid page and a limit between 1 and 50.')
  }

  let response: Response
  try {
    response = await fetch(`${API_URL}/posts?page=${page}&limit=${limit}`, {
      method: 'GET',
      signal,
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new Error('Cannot load posts. Check your connection and try again.', { cause: error })
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(typeof data?.message === 'string' ? data.message : 'Could not load posts. Please try again.')
  }
  if (
    !Array.isArray(data?.posts) || data?.page !== page ||
    typeof data?.hasNextPage !== 'boolean' ||
    !Number.isSafeInteger(data?.total) || data.total < 0
  ) {
    throw new Error('The server returned an unexpected feed response. Please try again.')
  }

  const feedPosts = data.posts as FeedPost[]
  // some checks on each returned post
  const posts = feedPosts.map(post => {
    if (
      typeof post?._id !== 'string' ||
      typeof post?.createdAt !== 'string' || !Number.isFinite(Date.parse(post.createdAt)) ||
      !(post.text == null || typeof post.text === 'string') ||
      !(post.imageUrl == null || typeof post.imageUrl === 'string') ||
      !(post.author === null || (typeof post.author?._id === 'string' && typeof post.author?.username === 'string')) ||
      !Array.isArray(post.likes) ||
      post.likes.some(user => typeof user?._id !== 'string' || typeof user?.username !== 'string') ||
      !Number.isSafeInteger(post.commentsCount) || post.commentsCount < 0
    ) {
      throw new Error('The server returned an unexpected post. Please try again.')
    }

    return {
      id: post._id,
      author: displayUser(post.author),
      text: post.text ?? '',
      image: post.imageUrl ?? undefined,
      createdAt: Date.parse(post.createdAt),
      likes: post.likes.map(displayUser),
      comments: [],
      commentsCount: post.commentsCount,
      saved: false,
    } satisfies Post
  })

  return { posts, page: data.page as number, hasNextPage: data.hasNextPage as boolean, total: data.total as number }
}

export async function togglePostLike(postId: string) {
  const token = sessionStorage.getItem(TOKEN_KEY)
  if (!token) throw new Error('Please log in to like a post.')

  let response: Response
  try {
    response = await fetch(`${API_URL}/posts/${postId}/like`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
    })
  } catch (error) {
    throw new Error('Cannot update your like. Check your connection and try again.', { cause: error })
  }

  if (response.status === 401) throw new Error('Your session expired. Please log in again.')

  const data = await response.json().catch(() => null) // fall back or null if json parsing fails
  if (!response.ok) {
    throw new Error(typeof data?.message === 'string' ? data.message : 'Could not update your like. Please try again.')
  }
  if (
    data?.postId !== postId || typeof data?.liked !== 'boolean' ||
    !Array.isArray(data?.likes) || data.likesCount !== data.likes.length ||
    data.likes.some((user: FeedUser) => typeof user?._id !== 'string' || typeof user?.username !== 'string')
  ) {
    throw new Error('The server returned an unexpected like response. Please refresh the feed.')
  }

  const usersWhoLiked: FeedUser[] = data.likes
  const likes: User[] = []

  for (const user of usersWhoLiked) {
    const displayDetails = displayUser(user)
    likes.push(displayDetails)
  }

  return { likes }
}

export async function createComment(postId: string, text: string) {
  const token = sessionStorage.getItem(TOKEN_KEY)
  if (!token) throw new Error('Please log in to comment.')

  const commentText = text.trim()
  if (!commentText) throw new Error('Write a comment before sending.')

  let response: Response
  try {
    response = await fetch(`${API_URL}/posts/${postId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ text: commentText }),
    })
  } catch (error) {
    throw new Error('Cannot send your comment. Your text is still here. Please try again.', { cause: error })
  }

  if (response.status === 401) throw new Error('Your session expired. Please log in again.')

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(typeof data?.message === 'string' ? data.message : 'Could not add your comment. Please try again.')
  }

  const savedComment = data?.comment
  if (
    typeof savedComment?._id !== 'string' ||
    typeof savedComment?.text !== 'string' ||
    typeof savedComment?.author?._id !== 'string' ||
    typeof savedComment?.author?.username !== 'string' ||
    typeof savedComment?.createdAt !== 'string' || !Number.isFinite(Date.parse(savedComment.createdAt)) ||
    !Number.isSafeInteger(data?.commentsCount) || data.commentsCount < 1
  ) {
    throw new Error('The server returned an unexpected comment response. Please check before sending again.')
  }

  const comment: Comment = {
    id: savedComment._id,
    author: displayUser(savedComment.author),
    text: savedComment.text,
    createdAt: Date.parse(savedComment.createdAt),
  }
  const commentsCount: number = data.commentsCount

  return { comment, commentsCount } // return the posted comment, and updated comments count
}

type SavedComment = {
  _id: string
  author: FeedUser | null
  text: string
  createdAt: string
}

export async function getPostComments(postId: string, page = 1, limit = 10, signal?: AbortSignal) {
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 50) {
    throw new Error('Choose a valid comment page and a limit between 1 and 50.')
  }

  let response: Response
  try {
    response = await fetch(`${API_URL}/posts/${postId}/comments?page=${page}&limit=${limit}`, {
      method: 'GET',
      signal,
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new Error('Cannot load comments. Check your connection and try again.', { cause: error })
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(typeof data?.message === 'string' ? data.message : 'Could not load comments. Please try again.')
  }
  if (
    !Array.isArray(data?.comments) || data?.page !== page ||
    !Number.isSafeInteger(data?.total) || data.total < 0 ||
    typeof data?.hasNextPage !== 'boolean'
  ) {
    throw new Error('The server returned an unexpected comments response. Please try again.')
  }

  const savedComments: SavedComment[] = data.comments
  const comments: Comment[] = []

  for (const savedComment of savedComments) {
    if (
      typeof savedComment?._id !== 'string' ||
      typeof savedComment?.text !== 'string' ||
      typeof savedComment?.createdAt !== 'string' || !Number.isFinite(Date.parse(savedComment.createdAt)) ||
      !(savedComment.author === null || (typeof savedComment.author?._id === 'string' && typeof savedComment.author?.username === 'string'))
    ) {
      throw new Error('The server returned an unexpected comment. Please try again.')
    }

    const comment: Comment = {
      id: savedComment._id,
      author: displayUser(savedComment.author),
      text: savedComment.text,
      createdAt: Date.parse(savedComment.createdAt),
    }
    comments.push(comment)
  }

  const total: number = data.total
  const hasNextPage: boolean = data.hasNextPage
  return { comments, page, total, hasNextPage }
}
