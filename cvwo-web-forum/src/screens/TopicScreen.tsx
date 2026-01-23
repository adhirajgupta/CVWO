/* eslint-disable @typescript-eslint/no-explicit-any */
import Masonry from 'react-masonry-css'
import { Box, Container, Stack, Typography,TextField } from '@mui/material'
import Modal from '@mui/material/Modal'
import Button from '@mui/material/Button'
import DialogActions from '@mui/material/DialogActions'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import TopicCard from '../components/Card'
import { login, hasSeenWelcome, markWelcomeSeen } from '../api/auth'
import { fetchTopics, type Topic } from '../api/forum'
import { AUTH_EVENT } from '../utils/events'
import { useAuth } from '../context/AuthContext'
import { MotionBox } from '../components/motion'
import HomeHero from '../components/HomeHero'

const TopicScreen = () => {
  const navigate = useNavigate()
  const { user, setUser } = useAuth()
  const [topics, setTopics] = useState<Topic[]>([])
  const [loadingTopics, setLoadingTopics] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const offsetRef = useRef(0)
  const fetchingRef = useRef(false)
  const loadingTopicsRef = useRef(false)
  const loadingMoreRef = useRef(false)
  const hasMoreRef = useRef(true)
  const limit = 30
  const [showWelcome, setShowWelcome] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const renderCount = useRef(0)
  renderCount.current += 1
  if (import.meta.env.DEV) {
    console.log(`[TopicScreen] render #${renderCount.current}`)
  }

  useEffect(() => {
    const hasSeen = hasSeenWelcome()
    if (!hasSeen && !user) {
      setShowWelcome(true)
    }
  }, [user])

  const loadTopics = useCallback(
    async (isInitial = false) => {
      if (
        fetchingRef.current ||
        loadingTopicsRef.current ||
        loadingMoreRef.current ||
        (!isInitial && !hasMoreRef.current)
      ) {
        return
      }
      fetchingRef.current = true
      if (isInitial) {
        setLoadingTopics(true)
        loadingTopicsRef.current = true
        offsetRef.current = 0
      } else {
        setLoadingMore(true)
        loadingMoreRef.current = true
      }
      try {
        const data = await fetchTopics({ limit, offset: offsetRef.current })
        console.log('[TopicScreen] fetched topics', {
          count: data.length,
          sample: data.slice(0, 3).map((t) => ({ id: t.id, name: t.name, postsCount: t.postsCount })),
        })
        const safe = Array.isArray(data) ? data : []
        setTopics((prev) => {
          const merged = offsetRef.current === 0 ? safe : [...prev, ...safe]
          const seen = new Set<string>()
          return merged.filter((t) => {
            if (seen.has(t.id)) return false
            seen.add(t.id)
            return true
          })
        })
        offsetRef.current += safe.length
        const nextHasMore = safe.length === limit
        hasMoreRef.current = nextHasMore
        setHasMore(nextHasMore)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load topics')
      } finally {
        setLoadingTopics(false)
        loadingTopicsRef.current = false
        setLoadingMore(false)
        loadingMoreRef.current = false
        fetchingRef.current = false
      }
    },
    [limit],
  )

  useEffect(() => {

    offsetRef.current = 0
    hasMoreRef.current = true
    setHasMore(true)
    setTopics([])
    loadTopics(true)

  }, [user])

  const loadMoreRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const node = loadMoreRef.current
    if (!node) return
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (
          !entry.isIntersecting ||
          !hasMoreRef.current ||
          fetchingRef.current ||
          loadingTopicsRef.current ||
          loadingMoreRef.current
        ) {
          return
        }
        observer.unobserve(entry.target)
        void loadTopics(false).finally(() => {
          observer.observe(entry.target)
        })
      },
      { rootMargin: '200px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [loadTopics])

  useEffect(() => {
    const openAuth = () => {
      setShowWelcome(true)
      setError(null)
    }
    window.addEventListener(AUTH_EVENT, openAuth)
    return () => window.removeEventListener(AUTH_EVENT, openAuth)
  }, [])

  const handleDismissWelcome = () => {
    markWelcomeSeen()
    setShowWelcome(false)
    setUsername('')
    setPassword('')
    setError(null)
  }

  const handleLogin = async () => {
    if (!username || !password) {
      setError('Please enter a username and password.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const authed = await login(username, password)
      setUser(authed)
      setShowWelcome(false)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed'
      setError(message)
    } finally {
      setSubmitting(false)
    }
  }

  const formatPosts = (count: number) => `${count.toLocaleString()} posts`

  return (
    <Box sx={{ bgcolor: '#f7f7f8' }}>
      <HomeHero heroImageUrl="/src/assets/cbw-hero.png" />
      {
        console.log('[TopicScreen] topics count:', topics)
      }
      <Container sx={{ py: { xs: 6, md: 8 } }} >
        <Stack spacing={3}>
          <Typography variant="h5" fontWeight={800}>
            Browse By Topic
          </Typography>
          <Masonry
            breakpointCols={{ default: 3, 900: 1 }}
            className="masonry-grid"
            columnClassName="masonry-grid_column"
          >
            {loadingTopics && topics.length === 0 ? (
              <Typography color="text.secondary">Loading topics...</Typography>
            ) : null}
            {!loadingTopics && topics.length === 0 ? (
              <Typography color="text.secondary">No topics yet. Create one from the backend to get started.</Typography>
            ) : null}
            {topics.map((topic) => (
              <TopicCard
                key={topic.id}
                title={topic.name}
                description={topic.description || 'No description yet.'}
                meta={formatPosts(topic.postsCount)}
                creator={`By ${topic.authorName}`}
                onClick={() => navigate(`/topics/${topic.id}`)}
              />
            ))}
            {hasMore ? (
              <Box ref={loadMoreRef} sx={{ py: 2, textAlign: 'center' }}>
                {loadingMore ? <Typography color="text.secondary">Loading more...</Typography> : null}
              </Box>
            ) : null}
          </Masonry>
        </Stack>
      </Container>

      <Modal
        open={showWelcome}
        onClose={handleDismissWelcome}
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}
      >
        <MotionBox
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          sx={{
            bgcolor: 'background.paper',
            borderRadius: 2,
            boxShadow: 24,
            width: '100%',
            maxWidth: 420,
            p: 3,
          }}
        >
          <Stack spacing={2.5}>
            <Typography variant="h6" fontWeight={800} textAlign="center">
              Welcome
            </Typography>
            <TextField
              label="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              fullWidth
              autoFocus
              disabled={submitting}
            />
            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
              disabled={submitting}
            />
            {error ? (
              <Typography color="error" variant="body2" textAlign="center">
                {error}
              </Typography>
            ) : null}
            <DialogActions sx={{ p: 0, justifyContent: 'space-between' }}>
              <Button onClick={handleDismissWelcome} sx={{ textTransform: 'none' }}>
                Enter as guest
              </Button>
              <Button
                variant="contained"
                onClick={handleLogin}
                sx={{ textTransform: 'none' }}
                disabled={submitting}
              >
                {submitting ? 'Signing in...' : 'Enter'}
              </Button>
            </DialogActions>
          </Stack>
        </MotionBox>
      </Modal>
    </Box>
  )
}

export default TopicScreen
