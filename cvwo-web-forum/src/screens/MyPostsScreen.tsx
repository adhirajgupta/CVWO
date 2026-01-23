import { useEffect, useState } from "react"
import { Box, Card, CardActionArea, CardContent, Chip, Container, Stack, Typography } from "@mui/material"
import Masonry from "react-masonry-css"
import { useNavigate } from "react-router"
import { fetchMyPosts, type PostSummary } from "../api/forum"
import { useAuth } from "../context/AuthContext"
import { formatDate } from "../utils/date"

const MyPostsScreen = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [posts, setPosts] = useState<PostSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const load = async () => {
      if (!user) {
        if (active) {
          setError('Please sign in to view your posts.')
          setPosts([])
          setLoading(false)
        }
        return
      }
      setLoading(true)
      try {
        const data = await fetchMyPosts(user.userId, 'PUBLISHED')
        if (!active) return
        setPosts(Array.isArray(data) ? data : [])
        setError(null)
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : 'Failed to load posts')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [user])

  const safePosts = Array.isArray(posts) ? posts : []

  const buildSnippet = (text: string) => {
    if (!text) return ''
    let cleaned = text.replace(/!\[[^\]]*]\([^)]*\)/g, '') 
    cleaned = cleaned.replace(/[`*_>#]/g, '') 
    cleaned = cleaned.replace(/\s+/g, ' ').trim()
    const limit = 180
    return cleaned.length > limit ? `${cleaned.slice(0, limit)}…` : cleaned
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
      <Stack spacing={3}>
        <Stack spacing={0.5}>
          <Typography variant="h4" fontWeight={800}>
            My Posts
          </Typography>
          <Typography color="text.secondary">All posts you've created.</Typography>
        </Stack>

        {error ? <Typography color="error">{error}</Typography> : null}
        {loading ? <Typography>Loading...</Typography> : null}
        {!loading && !error && safePosts.length === 0 ? (
          <Typography color="text.secondary">You have not created any posts yet.</Typography>
        ) : null}

        <Masonry breakpointCols={{ default: 2, 900: 1 }} className="masonry-grid" columnClassName="masonry-grid_column">
          {safePosts.map((post) => (
            <Card
              key={post.id}
              elevation={3}
              sx={{
                borderRadius: 2,
                bgcolor: 'background.paper',
                '&:hover': { boxShadow: 15, cursor: 'pointer' },
              }}
            >
              <CardActionArea onClick={() => navigate(`/topics/${post.topicId}/posts/${post.id}`)}>
                <CardContent>
                  <Stack spacing={1.25}>
                    <Typography variant="h6" fontWeight={800}>
                      {post.heading}
                    </Typography>
                    <Typography color="text.secondary" sx={{ lineHeight: 1.6 }}>
                      {buildSnippet(post.excerpt)}
                    </Typography>
                    <Stack direction="row" spacing={1} alignItems="center" color="text.secondary" flexWrap="wrap">
                      <Chip size="small" label={post.state === 'PUBLISHED' ? 'Published' : 'Draft'} />
                      <Typography variant="body2">
                        {formatDate(post.createdAt)} · {post.commentCount} comments
                      </Typography>
                    </Stack>
                  </Stack>
                </CardContent>
              </CardActionArea>
            </Card>
          ))}
        </Masonry>
      </Stack>
    </Container>
  )
}

export default MyPostsScreen
