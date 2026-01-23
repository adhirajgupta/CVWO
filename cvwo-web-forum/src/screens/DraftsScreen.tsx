import { Button, Card, CardActions, CardContent, Container, Grid, Stack, Typography, Box } from '@mui/material'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { fetchMyPosts, type PostSummary } from '../api/forum'
import { useAuth } from '../context/AuthContext'
import { formatDate } from '../utils/date'
import { renderMarkdown } from '../utils/markdown'

const DraftsScreen = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [drafts, setDrafts] = useState<PostSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const load = async () => {
      if (!user) {
        if (active) {
          setError('Please sign in to view drafts.')
          setDrafts([])
          setLoading(false)
        }
        return
      }
      setLoading(true)
      try {
        const posts = await fetchMyPosts(user.userId, 'DRAFT')
        if (!active) return
        setDrafts(posts)
        setError(null)
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : 'Failed to load drafts')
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
            Drafts
          </Typography>
          <Typography color="text.secondary">Pick up where you left off.</Typography>
        </Stack>

        {error ? <Typography color="error">{error}</Typography> : null}
        {loading ? <Typography>Loading drafts...</Typography> : null}
        {!loading && !error && (Array.isArray(drafts) ? drafts.length === 0 : true) ? (
          <Typography color="text.secondary">No drafts yet.</Typography>
        ) : null}

        <Grid container spacing={3}>
          {(Array.isArray(drafts) ? drafts : []).map((draft) => (
            <Grid item xs={12} md={6} lg={4} key={draft.id}>
              <Card variant="outlined" sx={{ borderRadius: 2, height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" fontWeight={700} gutterBottom noWrap>
                    {draft.heading}
                  </Typography>
                  <Box
                    sx={{
                      color: 'text.secondary',
                      lineHeight: 1.6,
                      '& strong': { fontWeight: 700 },
                      '& em': { fontStyle: 'italic' },
                    }}
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(draft.excerpt) || draft.excerpt }}
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5 }}>
                    Created {formatDate(draft.createdAt)}
                  </Typography>
                </CardContent>
                <CardActions sx={{ px: 2, pb: 2, gap: 1 }}>
                  <Button
                    variant="contained"
                    size="small"
                    onClick={() => navigate(`/topics/${draft.topicId}/posts/${draft.id}/edit`)}
                  >
                    Continue
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => navigate(`/topics/${draft.topicId}/posts/${draft.id}/edit`)}
                  >
                    Publish
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Stack>
    </Container>
  )
}

export default DraftsScreen
