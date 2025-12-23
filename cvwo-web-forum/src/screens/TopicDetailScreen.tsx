import Masonry from 'react-masonry-css'
import { Avatar, Card, CardActionArea, CardContent, Chip, Container, Stack, SvgIcon, Typography } from '@mui/material'
import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router'
import { posts, topics } from '../data/mockForum'

const ClockGlyph = (props: any) => (
  <SvgIcon {...props}>
    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm-.75-12h1.5v4.25l3.25 1.95-.75 1.23-4-2.43V8z" />
  </SvgIcon>
)

const EyeGlyph = (props: any) => (
  <SvgIcon {...props}>
    <path d="M12 5c-4.9 0-9 3.5-10 7 1 3.5 5.1 7 10 7s9-3.5 10-7c-1-3.5-5.1-7-10-7zm0 12c-2.8 0-5-2.2-5-5s2.2-5 5-5 5 2.2 5 5-2.2 5-5 5zm0-8.2A3.2 3.2 0 0 0 8.8 12 3.2 3.2 0 0 0 12 15.2 3.2 3.2 0 0 0 15.2 12 3.2 3.2 0 0 0 12 8.8z" />
  </SvgIcon>
)

const CommentGlyph = (props: any) => (
  <SvgIcon {...props}>
    <path d="M20 2H4a2 2 0 0 0-2 2v14l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z" />
  </SvgIcon>
)

const TopicDetailScreen = () => {
  const { topicId } = useParams()
  const navigate = useNavigate()

  const topic = useMemo(() => topics.find((t) => t.id === topicId), [topicId])
  const topicPosts = useMemo(() => posts.filter((p) => p.topicId === topicId), [topicId])

  if (!topic) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Typography variant="h5" fontWeight={700} gutterBottom>
          Topic not found
        </Typography>
        <Typography color="text.secondary">The topic you are looking for does not exist.</Typography>
      </Container>
    )
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
      <Stack spacing={2} sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={800}>
          {topic.title}
        </Typography>
        <Typography color="text.secondary">{topic.description}</Typography>
        <Stack direction="row" spacing={1}>
          <Chip label={`${topic.postsCount.toLocaleString()} posts`} size="small" />
        </Stack>
      </Stack>

      <Masonry
        breakpointCols={{ default: 2, 900: 1 }}
        className="masonry-grid"
        columnClassName="masonry-grid_column"
      >
        {topicPosts.map((post) => (
          <Card
          elevation={3}
            key={post.id}
            // variant="outlined"
            sx={{
              borderRadius: 2,
              bgcolor: 'background.paper',
              '&:hover': { boxShadow: 15, cursor: 'pointer' },
            }}
          >
            <CardActionArea onClick={() => navigate(`/topics/${topic.id}/posts/${post.id}`)}>
              <CardContent>
                <Stack spacing={1.5}>
                  <Typography variant="h6" fontWeight={800}>
                    {post.title}
                  </Typography>
                  <Typography color="text.secondary">{post.excerpt}</Typography>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', color: 'primary.contrastText' }}>
                      {post.authorAvatar}
                    </Avatar>
                    <Typography variant="body2" fontWeight={600}>
                      {post.author}
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={2} flexWrap="wrap" alignItems="center" color="text.secondary">
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <ClockGlyph fontSize="small" />
                      <Typography variant="body2">{post.date}</Typography>
                    </Stack>
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <EyeGlyph fontSize="small" />
                      <Typography variant="body2">{post.views.toLocaleString()} views</Typography>
                    </Stack>
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <CommentGlyph fontSize="small" />
                      <Typography variant="body2">{post.commentsCount} comments</Typography>
                    </Stack>
                  </Stack>
                </Stack>
              </CardContent>
            </CardActionArea>
          </Card>
        ))}
      </Masonry>
    </Container>
  )
}

export default TopicDetailScreen
