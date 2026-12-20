export type User = {
  id: string
  name: string
  handle: string
  bio: string
  color: 'blue' | 'green' | 'peach' | 'rose'
}

export type Comment = {
  id: string
  author: User
  text: string
  createdAt: number
}

export type Post = {
  id: string
  author: User
  text: string
  image?: string
  createdAt: number
  likes: User[]
  comments: Comment[]
  commentsCount?: number
  saved: boolean
}
