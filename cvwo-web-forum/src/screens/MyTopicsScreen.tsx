import { useEffect, useState } from 'react'
import { Container, Stack, Typography } from '@mui/material'
import Masonry from 'react-masonry-css'
import { useNavigate } from 'react-router'
import { fetchTopics, type Topic } from '../api/forum'
import { useAuth } from '../context/AuthContext'
import TopicCard from '../components/Card'
import { formatDate } from '../utils/date'

const MyTopicsScreen = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [topics, setTopics] = useState<Topic[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const load = async () => {
      if (!user) {
        if (active) {
          setError('Please sign in to view your topics.')
          setTopics([])
          setLoading(false)
        }
        return
      }
      setLoading(true)
      try {
        const data = await fetchTopics()
        if (!active) return
        setTopics(data.filter((t) => t.userId === user.userId))
        setError(null)
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : 'Failed to load topics')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [user])

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
      <Stack spacing={3}>
        <Stack spacing={0.5}>
          <Typography variant="h4" fontWeight={800}>
            My Topics
          </Typography>
          <Typography color="text.secondary">Topics you created.</Typography>
        </Stack>

        {error ? <Typography color="error">{error}</Typography> : null}
        {loading ? <Typography>Loading...</Typography> : null}
        {!loading && !error && (Array.isArray(topics) ? topics.length === 0 : true) ? (
          <Typography color="text.secondary">You have not created any topics yet.</Typography>
        ) : null}

        <Masonry breakpointCols={{ default: 3, 900: 1 }} className="masonry-grid" columnClassName="masonry-grid_column">
          {(Array.isArray(topics) ? topics : []).map((topic) => (
            <TopicCard
              key={topic.id}
              title={topic.name}
              description={topic.description || 'No description yet.'}
              meta={`${topic.postsCount} posts`}
              creator={`By ${topic.authorName} · ${formatDate(topic.createdAt)}`}
              onClick={() => navigate(`/topics/${topic.id}`)}
            />
          ))}
        </Masonry>
      </Stack>
    </Container>
  )
}

export default MyTopicsScreen
