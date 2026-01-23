import Masonry from 'react-masonry-css'
import { Avatar, Box, Card, CardActionArea, CardContent, Chip, Container, Stack, SvgIcon, Typography } from '@mui/material'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { fetchPostsByTopic, fetchTopic, PostSummary, Topic } from '../api/forum'
import { formatDate } from '../utils/date'
import { renderMarkdown } from '../utils/markdown'

const ClockGlyph = (props: any) => (
	<SvgIcon {...props}>
		<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm-.75-12h1.5v4.25l3.25 1.95-.75 1.23-4-2.43V8z" />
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

	const [topic, setTopic] = useState<Topic | null>(null)
	const [topicPosts, setTopicPosts] = useState<PostSummary[]>([])
	const [loading, setLoading] = useState(true)
	const [loadingMorePosts, setLoadingMorePosts] = useState(false)
	const [hasMorePosts, setHasMorePosts] = useState(true)
	const postsOffset = useRef(0)
	const postsLimit = 30
	const fetchingPostsRef = useRef(false)
	const loadingMorePostsRef = useRef(false)
	const hasMorePostsRef = useRef(true)
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		let active = true
		const load = async () => {
			if (!topicId) return
			setLoading(true)
			try {
				const t = await fetchTopic(topicId)
				if (!active) return
				setTopic(t)
				postsOffset.current = 0
				setTopicPosts([])
				setHasMorePosts(true)
				hasMorePostsRef.current = true
				setError(null)
				await loadPosts(true)
			} catch (err) {
				if (!active) return
				setError(err instanceof Error ? err.message : 'Failed to load topic')
			} finally {
				if (active) {
					setLoading(false)
				}
			}
		}
		load()
		return () => {
			active = false
		}
	}, [topicId])

	const loadPosts = useCallback(
		async (isInitial = false) => {
			if (
				!topicId ||
				fetchingPostsRef.current ||
				loadingMorePostsRef.current ||
				(!isInitial && !hasMorePostsRef.current)
			) {
				return
			}
			fetchingPostsRef.current = true
			if (isInitial) {
				postsOffset.current = 0
			}
			setLoadingMorePosts(true)
			loadingMorePostsRef.current = true
			try {
        const data = await fetchPostsByTopic(topicId, { limit: postsLimit, offset: postsOffset.current })
        console.log('[TopicDetail] fetched posts', {
          count: data.length,
          offset: postsOffset.current,
          sample: data.slice(0, 3).map((p) => ({ id: p.id, heading: p.heading, createdAt: p.createdAt })),
        })
        const safe = Array.isArray(data) ? data : []
        setTopicPosts((prev) => {
          const merged = postsOffset.current === 0 ? safe : [...prev, ...safe]
          const byId = new Map<string, PostSummary>()
          for (const p of merged) {
            byId.set(p.id, p)
          }
          return Array.from(byId.values())
        })
				postsOffset.current += safe.length
				const nextHasMore = safe.length === postsLimit
				hasMorePostsRef.current = nextHasMore
				setHasMorePosts(nextHasMore)
			} catch (err) {
				setError(err instanceof Error ? err.message : 'Failed to load posts')
			} finally {
				setLoadingMorePosts(false)
				loadingMorePostsRef.current = false
				fetchingPostsRef.current = false
			}
		},
		[postsLimit, topicId],
	)

	useEffect(() => {
		loadPosts(true)
	}, [topicId])

	const buildSnippet = (text: string) => {
		if (!text) return ''
		let cleaned = text.replace(/!\[[^\]]*]\([^)]*\)/g, '')
		cleaned = cleaned.replace(/[`*_>#]/g, '')
		cleaned = cleaned.replace(/\s+/g, ' ').trim()
		const limit = 180
		return cleaned.length > limit ? `${cleaned.slice(0, limit)}…` : cleaned
	}

	const loadMoreRef = useRef<HTMLDivElement | null>(null)
	useEffect(() => {
		const node = loadMoreRef.current
		if (!node) return
		const observer = new IntersectionObserver(
			(entries) => {
				const entry = entries[0]
				if (
					!entry.isIntersecting ||
					!hasMorePostsRef.current ||
					fetchingPostsRef.current ||
					loadingMorePostsRef.current
				) {
					return
				}
				observer.unobserve(entry.target)
				void loadPosts(false).finally(() => observer.observe(entry.target))
			},
			{ rootMargin: '200px' },
		)
		observer.observe(node)
		return () => observer.disconnect()
	}, [loadPosts])

	if (loading) {
		return (
			<Container maxWidth="md" sx={{ py: 8 }}>
				<Typography>Loading topic...</Typography>
			</Container>
		)
	}

	if (!topic || error) {
		return (
			<Container maxWidth="md" sx={{ py: 8 }}>
				<Typography variant="h5" fontWeight={700} gutterBottom>
					Topic not found
				</Typography>
				<Typography color="text.secondary">{error ?? 'The topic you are looking for does not exist.'}</Typography>
			</Container>
		)
	}

	return (
		<Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
			<Stack spacing={2} sx={{ mb: 4 }}>
				<Typography variant="h4" fontWeight={800}>
					{topic.name}
				</Typography>
				<Box
					sx={{
						color: 'text.secondary',
						lineHeight: 1.6,
						'& strong': { fontWeight: 700 },
						'& em': { fontStyle: 'italic' },
					}}
					dangerouslySetInnerHTML={{
						__html: renderMarkdown(topic.description) || (topic.description || 'No description yet.'),
					}}
				/>
				<Typography color="text.secondary">
					By {topic.authorName} - {formatDate(topic.createdAt)}
				</Typography>
				<Stack direction="row" spacing={1}>
					<Chip label={`${topic.postsCount.toLocaleString()} posts`} size="small" />
				</Stack>
			</Stack>

      {topicPosts === null || topicPosts.length === 0 ? (
        <Stack
          spacing={1.5}
          alignItems="center"
          justifyContent="center"
          sx={{ py: 6, color: 'text.disabled' }}
				>
					<CommentGlyph sx={{ fontSize: 64, color: 'text.disabled' }} />
					<Typography variant="h6" fontWeight={700} color="text.disabled">
						No posts yet
					</Typography>
					<Typography color="text.disabled">
						Be the first to share something in this topic.
					</Typography>
				</Stack>
      ) : (
        <Masonry
          breakpointCols={{ default: 2, 900: 1 }}
          className="masonry-grid"
          columnClassName="masonry-grid_column"
        >
					{topicPosts.map((post) => (
						<Card
							elevation={3}
							key={post.id}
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
											{post.heading}
										</Typography>
										<Typography color="text.secondary" sx={{ lineHeight: 1.6 }}>
											{buildSnippet(post.excerpt)}
										</Typography>
										<Stack direction="row" alignItems="center" spacing={1}>
											<Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', color: 'primary.contrastText' }}>
												{post.authorName.slice(0, 2).toUpperCase()}
											</Avatar>
											<Typography variant="body2" fontWeight={600}>
												{post.authorName}
											</Typography>
										</Stack>
										<Stack direction="row" spacing={2} flexWrap="wrap" alignItems="center" color="text.secondary">
											<Stack direction="row" alignItems="center" spacing={0.5}>
												<ClockGlyph fontSize="small" />
												<Typography variant="body2">{formatDate(post.createdAt)}</Typography>
											</Stack>
											<Stack direction="row" alignItems="center" spacing={0.5}>
												<CommentGlyph fontSize="small" />
												<Typography variant="body2">{post.commentCount} comments</Typography>
											</Stack>
										</Stack>
									</Stack>
								</CardContent>
							</CardActionArea>
						</Card>
					))}
        </Masonry>
      )}
      {hasMorePosts ? (
        <Box ref={loadMoreRef} sx={{ textAlign: 'center', py: 3, display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'center' }}>
          {loadingMorePosts ? <Typography color="text.secondary">Loading more...</Typography> : null}
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ cursor: 'pointer', px: 2, py: 1, borderRadius: 1, border: '1px solid', borderColor: 'divider' }}
            onClick={() => {
              void loadPosts(false)
            }}
          >
            Load more posts
          </Typography>
        </Box>
      ) : null}
    </Container>
  )
}

export default TopicDetailScreen
