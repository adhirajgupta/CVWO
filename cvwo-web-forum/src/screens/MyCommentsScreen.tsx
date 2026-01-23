import { useEffect, useState } from 'react'
import { Card, CardContent, Container, Stack, Typography } from '@mui/material'
import { fetchMyComments, type Comment } from '../api/forum'
import { useAuth } from '../context/AuthContext'
import { formatDate } from '../utils/date'

const MyCommentsScreen = () => {
  const { user } = useAuth()
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const load = async () => {
      if (!user) {
        if (active) {
          setError('Please sign in to view your comments.')
          setComments([])
          setLoading(false)
        }
        return
      }
      setLoading(true)
      try {
        const data = await fetchMyComments(user.userId)
        if (!active) return
        setComments(data)
        setError(null)
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : 'Failed to load comments')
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
            My Comments
          </Typography>
          <Typography color="text.secondary">Comments you have written.</Typography>
        </Stack>

        {loading ? <Typography>Loading comments...</Typography> : null}
        {error ? <Typography color="error">{error}</Typography> : null}
        {!loading && !error && comments.length === 0 ? (
          <Typography color="text.secondary">You have not written any comments yet.</Typography>
        ) : null}

        <Stack spacing={2}>
          {comments.map((comment) => (
            <Card key={comment.id} variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                  On post: {comment.postHeading ?? comment.postId}
                </Typography>
                <Typography sx={{ mb: 1.5 }}>{comment.content}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {formatDate(comment.createdAt)}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Stack>
      </Stack>
    </Container>
  )
}

export default MyCommentsScreen
