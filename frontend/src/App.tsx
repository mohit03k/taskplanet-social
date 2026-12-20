import { useEffect, useRef, useState } from 'react'
import Avatar from './components/Avatar'
import Comments from './components/Comments'
import Composer from './components/Composer'
import Icon from './components/Icon'
import PostCard from './components/PostCard'
import type { Post, User } from './types'
import AuthForm from './components/AuthForm'
import useAuth from './hooks/useAuth'
import type { LoginDetails } from './api/auth'
import { createComment, createPost, getPostComments, getPosts, togglePostLike } from './api/posts'
import './App.css'

type View = 'feed' | 'saved' | 'profile' | 'comments' | 'auth'
type Filter = 'latest' | 'popular' | 'photos'

function App() {
  const { user: authUser, restoring, sessionError, signIn, signOut } = useAuth()
  const currentUser: User = authUser
    ? { id: authUser.id, name: authUser.username, handle: authUser.username, bio: '', color: 'blue' }
    : { id: '', name: 'Guest', handle: '', bio: '', color: 'blue' }
  const [posts, setPosts] = useState<Post[]>([])
  const [view, setView] = useState<View>('feed')
  const [filter, setFilter] = useState<Filter>('latest')
  const [search, setSearch] = useState('')
  const [profile, setProfile] = useState<User>(currentUser)
  const [selectedId, setSelectedId] = useState<string>()
  const [announcement, setAnnouncement] = useState('')
  const [feedPage, setFeedPage] = useState(0)
  const [hasMorePosts, setHasMorePosts] = useState(true)
  const [feedLoading, setFeedLoading] = useState(true)
  const [feedError, setFeedError] = useState('')
  const [commentsPage, setCommentsPage] = useState(0)
  const [commentsLoading, setCommentsLoading] = useState(false)
  const [commentsError, setCommentsError] = useState('')
  const [hasMoreComments, setHasMoreComments] = useState(false)
  const commentsRequest = useRef<AbortController | null>(null)
  const postChanges = useRef(0)
  const selectedPost = posts.find(post => post.id === selectedId)
  const savedCount = posts.filter(post => post.saved).length

  useEffect(() => {
    const controller = new AbortController()

    async function loadFeed() {
      try {
        const data = await getPosts(1, 10, controller.signal)
        if (controller.signal.aborted) return
        setPosts(previous => {
          const existingIds = new Set(previous.map(post => post.id))
          return [...previous, ...data.posts.filter(post => !existingIds.has(post.id))]
        })
        setFeedPage(data.page)
        setHasMorePosts(data.hasNextPage)
      } catch (error) {
        if (!controller.signal.aborted) {
          setFeedError(error instanceof Error ? error.message : 'Could not load posts. Please try again.')
        }
      } finally {
        if (!controller.signal.aborted) setFeedLoading(false)
      }
    }

    void loadFeed()
    return () => {
      controller.abort()
      commentsRequest.current?.abort()
    }
  }, [])

  useEffect(() => {
    if (feedPage === 0 || view === 'auth') return

    let refreshing = false
    let controller: AbortController | null = null

    async function refreshCounts() {
      if (document.hidden || refreshing) return
      refreshing = true
      controller = new AbortController()
      const changesBeforeRefresh = postChanges.current

      try {
        const freshPosts: Post[] = []
        for (let page = 1; page <= feedPage; page++) {
          const data = await getPosts(page, 10, controller.signal)
          freshPosts.push(...data.posts)
          if (!data.hasNextPage) break
        }

        // Keep a newer like or comment response if it arrived during the refresh.
        if (controller.signal.aborted || postChanges.current !== changesBeforeRefresh) return
        setPosts(previous => previous.map(post => {
          const freshPost = freshPosts.find(fresh => fresh.id === post.id)
          if (!freshPost) return post
          return { ...post, likes: freshPost.likes, commentsCount: Math.max(freshPost.commentsCount ?? 0, post.comments.length) }
        }))
      } catch {
        // Keep the current feed and try again at the next interval.
      } finally {
        refreshing = false
      }
    }

    const interval = window.setInterval(() => { void refreshCounts() }, 30_000)
    return () => {
      window.clearInterval(interval)
      controller?.abort()
    }
  }, [feedPage, view])

  async function loadMorePosts() {
    if (feedLoading) return
    setFeedLoading(true)
    setFeedError('')

    try {
      const data = await getPosts(feedPage + 1)
      setPosts(previous => {
        const existingIds = new Set(previous.map(post => post.id))
        return [...previous, ...data.posts.filter(post => !existingIds.has(post.id))]
      })
      setFeedPage(data.page)
      setHasMorePosts(data.hasNextPage)
    } catch (error) {
      setFeedError(error instanceof Error ? error.message : 'Could not load more posts. Please try again.')
    } finally {
      setFeedLoading(false)
    }
  }

  function navigate(next: View) {
    if (next === 'profile' && !authUser) next = 'auth'
    setView(next)
    setSearch('')
    if (next === 'profile') setProfile(currentUser)
  }

  function showProfile(user: User) {
    setProfile(user)
    setView('profile')
    setSearch('')
    window.scrollTo({ top: 0 })
  }

  function startPost() {
    if (!authUser) { navigate('auth'); return }
    navigate('feed')
    requestAnimationFrame(() => document.getElementById('post-text')?.focus())
  }

  async function toggleLike(id: string) { // on like this handler is called
    if (!authUser) { navigate('auth'); return }
    const { likes } = await togglePostLike(id)
    postChanges.current += 1
    setPosts(previous => previous.map(post => post.id === id ? { ...post, likes } : post))
  }

  function toggleSave(id: string) {
    setPosts(previous => previous.map(post => post.id === id ? { ...post, saved: !post.saved } : post))
  }

  async function addPost(text: string, imageUrl?: string) {
    if (!authUser) throw new Error('Please log in before creating a post.')

    const savedPost = await createPost({ text, imageUrl })
    const post: Post = {
      id: savedPost._id,
      author: currentUser,
      text: savedPost.text ?? '',
      image: savedPost.imageUrl ?? undefined,
      createdAt: Date.parse(savedPost.createdAt),
      likes: [],
      comments: [],
      saved: false,
    }
    setPosts(previous => [post, ...previous])
    setFilter('latest')
    setSearch('')
    setAnnouncement('Your post was published.')
  }

  async function addComment(id: string, text: string) {
    if (!authUser) throw new Error('Please log in to comment.')

    const { comment, commentsCount } = await createComment(id, text)
    postChanges.current += 1
    setPosts(previous => previous.map(post => {
      if (post.id !== id) return post
      return { ...post, comments: [...post.comments, comment], commentsCount }
    }))
    setAnnouncement('Your comment was added.')
  }

  async function handleLogin(details: LoginDetails) {
    await signIn(details)
    navigate('feed')
  }

  function handleLogout() {
    signOut()
    setPosts(previous => previous.map(post => ({ ...post, saved: false })))
    setAnnouncement('')
    navigate('feed')
  }

  async function loadComments(id: string, page: number) {
    commentsRequest.current?.abort()
    const controller = new AbortController()
    commentsRequest.current = controller
    setCommentsLoading(true)
    setCommentsError('')

    try {
      const data = await getPostComments(id, page, 10, controller.signal)
      if (controller.signal.aborted) return
      postChanges.current += 1

      setPosts(previous => previous.map(post => {
        if (post.id !== id) return post

        const comments = [...post.comments]
        for (const comment of data.comments) {
          if (!comments.some(existing => existing.id === comment.id)) comments.push(comment)
        }
        comments.sort((a, b) => a.createdAt - b.createdAt)

        // Preserve newly submitted comments if this response started earlier.
        const commentsCount = Math.max(data.total, post.commentsCount ?? 0, comments.length)
        return { ...post, comments, commentsCount }
      }))
      setCommentsPage(data.page)
      setHasMoreComments(data.hasNextPage)
    } catch (error) {
      if (!controller.signal.aborted) {
        setCommentsError(error instanceof Error ? error.message : 'Could not load comments. Please try again.')
      }
    } finally {
      if (!controller.signal.aborted) setCommentsLoading(false)
    }
  }

  function showComments(id: string) {
    setSelectedId(id)
    setView('comments')
    setSearch('')
    setCommentsPage(0)
    setHasMoreComments(false)
    void loadComments(id, 1)
    window.scrollTo({ top: 0 })
  }

  const profilePosts = posts.filter(post => post.author.id === profile.id)
  const searchTerm = search.trim().toLowerCase()
  let filteredPosts = posts.filter(post => {
    if (view === 'saved' && !post.saved) return false
    if (view === 'profile' && post.author.id !== profile.id) return false
    if (filter === 'photos' && view === 'feed' && !post.image) return false
    return !searchTerm || `${post.text} ${post.author.name} ${post.author.handle}`.toLowerCase().includes(searchTerm)
  })
  if (filter === 'popular' && view === 'feed') filteredPosts = [...filteredPosts].sort((a, b) => b.likes.length - a.likes.length)

  const pageTitle = view === 'auth' ? 'Your account' : view === 'feed' ? 'Community' : view === 'saved' ? 'Saved posts' : view === 'comments' ? 'Conversation' : 'Profile'
  const renderPost = (post: Post) => <PostCard key={post.id} post={post} userId={authUser?.id ?? ''} onLike={toggleLike} onSave={toggleSave} onComment={showComments} onProfile={showProfile} />

  const activeView = view === 'comments' ? 'feed' : view
  const noMatches = Boolean(searchTerm) || (view === 'feed' && filter !== 'latest') || view === 'profile'

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <div className="header-inner">
          <button className="brand" onClick={() => navigate('feed')} aria-label="TaskPlanet community home">
            <Icon name="planet" size={32} /><span>taskplanet</span>
          </button>
          <div className="search-box" role="search">
            <label className="sr-only" htmlFor="feed-search">Search posts or people</label>
            <input id="feed-search" type="search" placeholder="Search posts or people" value={search} onChange={event => {
              setSearch(event.target.value)
              if (view === 'comments') setView('feed')
            }} />
            {search && <button className="icon-button clear-search" aria-label="Clear search" onClick={() => setSearch('')}><Icon name="close" size={16} /></button>}
            <span className="search-symbol"><Icon name="search" size={17} /></span>
          </div>
          <div className="account-controls">
            {restoring ? <span className="session-loading" role="status">Checking session…</span> : authUser ? (
              <>
                <button className="account-button" onClick={() => navigate('profile')} aria-label="View your profile"><Avatar user={currentUser} size="small" /><span>{currentUser.name.split(' ')[0]}</span></button>
                <button className="logout-button" onClick={handleLogout}>Log out</button>
              </>
            ) : <button className="button primary" onClick={() => navigate('auth')}>Log in</button>}
          </div>
        </div>
        <nav className="desktop-nav" aria-label="Main navigation">
          <button className={activeView === 'feed' ? 'active' : ''} aria-current={activeView === 'feed' ? 'page' : undefined} onClick={() => navigate('feed')}><Icon name="globe" size={19} />Community</button>
          <button className={activeView === 'saved' ? 'active' : ''} aria-current={activeView === 'saved' ? 'page' : undefined} onClick={() => navigate('saved')}><Icon name="bookmark" size={19} />Saved posts{savedCount > 0 && <span className="count-badge">{savedCount}</span>}</button>
          <button className={activeView === 'profile' ? 'active' : ''} aria-current={activeView === 'profile' ? 'page' : undefined} onClick={() => navigate('profile')}><Icon name="user" size={19} />My profile</button>
        </nav>
      </header>

      <main id="main-content" className="main-content" tabIndex={-1}>
        <div className="page-heading">
          <div><h1>{pageTitle}</h1><p>{view === 'auth' ? 'Log in or create an account to join the conversation.' : view === 'feed' ? 'Good people. Fresh perspectives. Everyday moments.' : view === 'saved' ? 'The ideas and moments you want to come back to.' : view === 'comments' ? 'A little conversation can go a long way.' : 'A little about the person behind the posts.'}</p></div>
          {view === 'feed' && <span className="public-badge"><Icon name="globe" size={14} />Public feed</span>}
        </div>

        {sessionError && !authUser && <p className="form-error session-error" role="alert">{sessionError}</p>}
        {view === 'auth' ? (
          restoring ? <p className="session-loading" role="status">Restoring your session…</p> : <AuthForm onLogin={handleLogin} />
        ) : view === 'comments' && selectedPost ? (
          <>
            <button className="back-button" onClick={() => navigate('feed')}><Icon name="arrow" size={17} />Back to community</button>
            {renderPost(selectedPost)}
            <Comments key={selectedPost.id} post={selectedPost} user={authUser ? currentUser : null} onAdd={addComment} onProfile={showProfile} onLogin={() => navigate('auth')} loading={commentsLoading} loadError={commentsError} hasMore={hasMoreComments} onLoadMore={() => { void loadComments(selectedPost.id, commentsPage + 1) }} />
          </>
        ) : (
          <>
            {view === 'profile' && (
              <section className="profile-card card">
                <div className="profile-cover"><Icon name="planet" size={90} /></div>
                <div className="profile-details">
                  <Avatar user={profile} size="large" />
                  <span className="profile-member"><Icon name="globe" size={13} />Community member</span>
                  <h2>{profile.name}</h2><p className="profile-handle">@{profile.handle}</p>
                  <p className="profile-bio">{profile.bio}</p>
                  <div className="profile-stats"><span><strong>{profilePosts.length}</strong> Posts</span><span><strong>{profilePosts.reduce((total, post) => total + post.likes.length, 0)}</strong> Likes received</span></div>
                </div>
              </section>
            )}
            {view === 'feed' && (
              <>
                {restoring ? <div className="session-placeholder card" role="status">Restoring your session…</div> : authUser ? <Composer user={currentUser} onPost={addPost} /> : <section className="sign-in-prompt card"><div><h2>Have something to share?</h2><p>Log in or create an account to post, like, and comment.</p></div><button className="button primary" onClick={() => navigate('auth')}>Join the conversation</button></section>}
              </>
            )}
            {view === 'feed' && announcement && <div className="feed-notice" role="status"><Icon name="check" size={18} /><p>{announcement}</p><button className="icon-button" aria-label="Dismiss notification" onClick={() => setAnnouncement('')}><Icon name="close" size={16} /></button></div>}

            <div className="feed-toolbar">
              {view === 'feed' ? (
                <div className="feed-filters" role="group" aria-label="Filter posts">
                  {(['latest', 'popular', 'photos'] as Filter[]).map(value => (
                    <button key={value} className={filter === value ? 'selected' : ''} aria-pressed={filter === value} onClick={() => setFilter(value)}>
                      <Icon name={value === 'latest' ? 'feed' : value === 'popular' ? 'heart' : 'image'} size={17} />
                      {value === 'latest' ? 'All posts' : value === 'popular' ? 'Most liked' : 'With photos'}
                    </button>
                  ))}
                </div>
              ) : <h2>{view === 'saved' ? 'Your collection' : 'Posts'} <span className="count-badge">{filteredPosts.length}</span></h2>}
              <span className="feed-sort">{filter === 'popular' && view === 'feed' ? 'Most liked first' : 'Latest first'}</span>
            </div>
            {searchTerm && <p className="search-caption">{filteredPosts.length} {filteredPosts.length === 1 ? 'result' : 'results'} for “{search.trim()}”<button onClick={() => setSearch('')}>Clear search</button></p>}
            {(searchTerm || filter !== 'latest' || view === 'profile') && <p className="feed-scope">Search, filters, and profiles show matching posts from the loaded pages.</p>}
            {feedLoading && feedPage === 0 && <div className="feed-loading card" role="status">Loading posts…</div>}
            <div className="post-list">{filteredPosts.map(renderPost)}</div>
            {feedError && <div className="feed-error" role="alert"><p>{feedError}</p><button disabled={feedLoading} onClick={loadMorePosts}>{feedLoading ? 'Retrying…' : 'Try again'}</button></div>}
            {filteredPosts.length === 0 && !feedLoading && !feedError && (
              <section className="empty-state card">
                <span><Icon name={view === 'saved' ? 'bookmark' : 'feed'} size={30} /></span>
                <h2>{noMatches ? 'No matching posts loaded' : view === 'saved' ? 'Save something for later' : 'A fresh page, just for you'}</h2>
                <p>{noMatches ? (hasMorePosts ? 'Try another search or filter, or load more posts below.' : 'Try another search or filter.') : view === 'saved' ? 'Tap the bookmark on a post and you’ll find it here.' : 'Share a thought or a photo to start the conversation.'}</p>
                <button className="button primary" onClick={noMatches ? () => { setFilter('latest'); navigate('feed') } : view === 'saved' ? () => navigate('feed') : startPost}>{noMatches ? 'Show all posts' : view === 'saved' ? 'Explore the community' : 'Create a post'}</button>
              </section>
            )}
            {hasMorePosts && !feedError && view !== 'saved' && (feedPage > 0 || !feedLoading) ? <button className="load-more" disabled={feedLoading} onClick={loadMorePosts}>{feedLoading ? 'Loading…' : 'Show more posts'}<Icon name="plus" size={17} /></button> : !feedLoading && !feedError && filteredPosts.length > 0 && <p className="feed-end"><Icon name="check" size={15} />You’re all caught up. Take a little breather.</p>}
          </>
        )}
        <footer className="preview-footer"><Icon name="planet" size={17} /><span>TaskPlanet Social</span><span className="footer-divider">·</span><span>Posts, likes, and comments are saved · Bookmarks stay local</span></footer>
      </main>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        <button className={activeView === 'feed' ? 'active' : ''} aria-current={activeView === 'feed' ? 'page' : undefined} onClick={() => navigate('feed')}><Icon name="globe" />Community</button>
        <button onClick={startPost}><Icon name="plus" />Create</button>
        <button className={activeView === 'saved' ? 'active' : ''} aria-current={activeView === 'saved' ? 'page' : undefined} onClick={() => navigate('saved')}><Icon name="bookmark" />Saved</button>
        <button className={activeView === 'profile' ? 'active' : ''} aria-current={activeView === 'profile' ? 'page' : undefined} onClick={() => navigate('profile')}><Icon name="user" />Profile</button>
      </nav>
      {view !== 'feed' && <p className="sr-only" role="status">{announcement}</p>}
    </div>
  )
}

export default App
