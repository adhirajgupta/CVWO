/* eslint-disable @typescript-eslint/no-explicit-any */
import Masonry from 'react-masonry-css'
import {
  Box,
  Card,
  CardContent,
  Container,
  Grid,
  InputAdornment,
  Stack,
  SvgIcon,
  TextField,
  Typography,
} from '@mui/material'
import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import TopicCard from '../components/Card'
import { topics as topicData } from '../data/mockForum'

type NewsItem = { id: number; title: string; date: string }
type SolvedItem = { id: number; title: string; replies: number; timeAgo: string }

const SearchGlyph = (props: any) => (
  <SvgIcon {...props}>
    <path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-1.06 1.06l.27.28v.79l4.25 4.25 1.06-1.06L15.5 14zm-6 0A4.5 4.5 0 1 1 14 9.5 4.505 4.505 0 0 1 9.5 14z" />
  </SvgIcon>
)

const TopicScreen = () => {
  const navigate = useNavigate()
  const topics = useMemo(() => topicData, [])

  const news: NewsItem[] = useMemo(
    () => [
      { id: 1, title: 'Version 2.4 shipped with faster search.', date: 'Jan 10' },
      { id: 2, title: 'Mobile app beta invites now open.', date: 'Jan 7' },
      { id: 3, title: 'Join our design AMA next week.', date: 'Jan 5' },
    ],
    [],
  )

  const recentlySolved: SolvedItem[] = useMemo(
    () => [
      { id: 1, title: 'Fixing webhook signature errors', replies: 12, timeAgo: '2h ago' },
      { id: 2, title: 'Best way to handle dark mode toggles', replies: 8, timeAgo: '6h ago' },
      { id: 3, title: 'Optimizing image delivery', replies: 15, timeAgo: '1d ago' },
    ],
    [],
  )

  const formatPosts = (count: number) => `${count.toLocaleString()} posts`

  return (
    <Box sx={{ bgcolor: '#f7f7f8' }}>
      <Box
        component="section"
        sx={{
          bgcolor: '#0f0f10',
          color: 'white',
          py: { xs: 6, md: 8 },
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <Container maxWidth="lg">
          <Stack spacing={3} sx={{ maxWidth: 760 }}>
            <Typography variant="h3" fontWeight={800}>
              Find Solutions
            </Typography>
            <TextField
              fullWidth
              placeholder="Search the community"
              variant="outlined"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchGlyph htmlColor="rgba(255,255,255,0.7)" />
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'rgba(255,255,255,0.06)',
                  borderRadius: 2,
                  color: 'white',
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.15)' },
                  '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.35)' },
                },
              }}
            />
          </Stack>
        </Container>
      </Box>

      <Container sx={{ py: { xs: 6, md: 8 } }} backgroundColor="red" >
        <Box container spacing={{ xs: 4, md: 6 }} >
          <Grid item xs={12} md={8}>
            <Stack spacing={3}>
              <Typography variant="h5" fontWeight={800}>
                Browse By Topic
              </Typography>
              <Masonry
              
                breakpointCols={{ default: 3, 900: 1 }}
                className="masonry-grid"
                columnClassName="masonry-grid_column"
              >
                {topics.map((topic) => (
                  <TopicCard
                    key={topic.id}
                    title={topic.title}
                    description={topic.description}
                    meta={formatPosts(topic.postsCount)}
                    onClick={() => navigate(`/topics/${topic.id}`)}
                  />
                ))}
              </Masonry>
            </Stack>
          </Grid>

        
        </Box>
      </Container>
    </Box>
  )
}

export default TopicScreen
