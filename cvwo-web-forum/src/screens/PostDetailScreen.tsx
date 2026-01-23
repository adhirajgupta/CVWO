import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  Stack,
  SvgIcon,
  TextField,
  Typography,
} from '@mui/material'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router'
import { addComment, fetchComments, fetchPost, type Comment, type PostDetail } from '../api/forum'
import { useAuth } from '../context/AuthContext'
import { formatDate } from '../utils/date'
import { marked } from 'marked'

const EyeGlyph = (props: any) => (
  <SvgIcon {...props}>
    <path d="M12 5c-4.9 0-9 3.5-10 7 1 3.5 5.1 7 10 7s9-3.5 10-7c-1-3.5-5.1-7-10-7zm0 12c-2.8 0-5-2.2-5-5s2.2-5 5-5 5 2.2 5 5-2.2 5-5 5zm0-8.2A3.2 3.2 0 0 0 8.8 12 3.2 3.2 0 0 0 12 15.2 3.2 3.2 0 0 0 15.2 12 3.2 3.2 0 0 0 12 8.8z" />
  </SvgIcon>
)

const HeartGlyph = (props: any) => (
  <SvgIcon {...props}>
    <path d="M12 21s-6.2-4.3-9.2-8.1C.7 10.3 1 6.6 3.8 4.6c2.2-1.6 5.2-.8 6.7 1.1C12 3.8 14.9 3 17.1 4.6c2.8 2 3.1 5.7 1 8.3C18.2 16.7 12 21 12 21z" />
  </SvgIcon>
)

const CommentGlyph = (props: any) => (
  <SvgIcon {...props}>
    <path d="M20 2H4a2 2 0 0 0-2 2v14l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z" />
  </SvgIcon>
)

const avatarPalette = ['#0f766e', '#f59e0b', '#b45309', '#0f172a', '#334155', '#f97316', '#6b7280']
const pickColor = (seed: string) => {
  const safeSeed = seed && seed.length > 0 ? seed : 'X'
  return avatarPalette[Math.abs(safeSeed.charCodeAt(0)) % avatarPalette.length]
}

const PostDetailScreen = () => {
  const { postId } = useParams()
  const [post, setPost] = useState<PostDetail | null>(null)
  const [commentList, setCommentList] = useState<Comment[]>([])
  const [loadingComments, setLoadingComments] = useState(false)
  const [hasMoreComments, setHasMoreComments] = useState(true)
  const commentsOffset = useRef(0)
  const commentsLimit = 30
  const [commentText, setCommentText] = useState('')
  const [replyTarget, setReplyTarget] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')
  const [likes, setLikes] = useState(0)
  const [liked, setLiked] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()

  useEffect(() => {
    let active = true
    const load = async () => {
      if (!postId) return
      setLoading(true)
      try {
        const p = await fetchPost(postId)
        if (!active) return
        setPost(p)
        commentsOffset.current = 0
        setCommentList([])
        setHasMoreComments(true)
        setError(null)
        setLikes(p.likeCount)
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : 'Failed to load post')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [postId])

  const loadComments = useCallback(
    async (isInitial = false) => {
      if (!postId || loadingComments || (!isInitial && !hasMoreComments)) return
      if (isInitial) {
        commentsOffset.current = 0
      }
      setLoadingComments(true)
      try {
        const data = await fetchComments(postId, { limit: commentsLimit, offset: commentsOffset.current })
        const safe = Array.isArray(data) ? data : []
        setCommentList((prev) => (commentsOffset.current === 0 ? safe : [...prev, ...safe]))
        commentsOffset.current += safe.length
        setHasMoreComments(safe.length === commentsLimit)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load comments')
      } finally {
        setLoadingComments(false)
      }
    },
    [hasMoreComments, loadingComments, postId],
  )

  useEffect(() => {
    loadComments(true)
  }, [loadComments])

  const loadMoreRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const node = loadMoreRef.current
    if (!node) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadComments(false)
        }
      },
      { rootMargin: '200px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [loadComments])

  const safeComments = useMemo(() => (Array.isArray(commentList) ? commentList : []), [commentList])
  const topLevel = safeComments.filter((c) => !c.parentId)
  const repliesByParent = safeComments.reduce<Record<string, Comment[]>>((acc, comment) => {
    if (comment.parentId) {
      acc[comment.parentId] = acc[comment.parentId] ? [...acc[comment.parentId], comment] : [comment]
    }
    return acc
  }, {})
  const createdDate = post ? formatDate(post.createdAt) : ''

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Typography>Loading post...</Typography>
      </Container>
    )
  }

  if (!post || error) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Typography variant="h5" fontWeight={700} gutterBottom>
          Post not found
        </Typography>
        <Typography color="text.secondary">
          {error ?? 'The post you are looking for does not exist.'}
        </Typography>
      </Container>
    )
  }

  const handleAddComment = () => {
    if (!commentText.trim()) return
    if (!user) {
      setError('Please sign up or log in before commenting.')
      return
    }
    addComment(post.id, { user, content: commentText.trim() })
      .then((c) => {
        setCommentList((prev) => [...prev, c])
        setCommentText('')
        setError(null)
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to add comment'))
  }

  const handleAddReply = (parentId: string) => {
    if (!replyText.trim()) return
    if (!user) {
      setError('Please sign up or log in before replying.')
      return
    }
    addComment(post.id, { user, content: replyText.trim(), parentCommentId: parentId })
      .then((c) => {
        setCommentList((prev) => [...prev, c])
        setReplyText('')
        setReplyTarget(null)
        setError(null)
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to add reply'))
  }

  const handleToggleLike = () => {
    setLiked((prev) => !prev)
    setLikes((prev) => (liked ? prev - 1 : prev + 1))
  }

  return (
    <Container maxWidth="md" sx={{ py: { xs: 6, md: 8 } }}>
      <Stack spacing={3}>
        <Stack spacing={1}>
          <Typography variant="h4" fontWeight={800}>
            {post.heading}
          </Typography>
          <Stack direction="row" spacing={1} alignItems="center">
            <Avatar sx={{ width: 38, height: 38, bgcolor: pickColor(post.authorName), color: 'primary.contrastText' }}>
              {post.authorName.slice(0, 2).toUpperCase()}
            </Avatar>
            <Box>
              <Typography fontWeight={700}>{post.authorName}</Typography>
              <Typography color="text.secondary" variant="body2">
                {createdDate}
              </Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={1}>
            <Chip icon={<EyeGlyph />} label={`${likes} likes`} />
            <Chip icon={<CommentGlyph />} label={`${safeComments.length} comments`} />
            <Chip label={createdDate} />
          </Stack>
        </Stack>

        <Card variant="outlined" sx={{ borderRadius: 2 }}>
          <CardContent>
            <Box
              sx={{
                color: 'text.secondary',
                lineHeight: 1.7,
                '& strong': { fontWeight: 700 },
                '& em': { fontStyle: 'italic' },
                '& p': { marginBottom: 1.25 },
                '& img': { maxWidth: '100%', display: 'block', borderRadius: 2, my: 2 },
              }}
              dangerouslySetInnerHTML={{
                __html: post.content.trim().length ? marked.parse(post.content) : '',
              }}
            />
          </CardContent>
        </Card>

        <Stack direction="row" spacing={2} alignItems="center">
          <Button
            variant={liked ? 'contained' : 'outlined'}
            startIcon={<HeartGlyph />}
            onClick={handleToggleLike}
            sx={{ borderRadius: 2, textTransform: 'none' }}
          >
            {likes} {likes === 1 ? 'Like' : 'Likes'}
          </Button>
          <Typography color="text.secondary">
            {safeComments.length} comments - {createdDate}
          </Typography>
        </Stack>

        <Card variant="outlined" sx={{ borderRadius: 2 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={800} gutterBottom>
              Add a comment
            </Typography>
            {error && (
              <Typography color="error" variant="body2" sx={{ mb: 1 }}>
                {error}
              </Typography>
            )}
            <Stack spacing={2}>
              <TextField
                multiline
                minRows={3}
                placeholder="Share your thoughts..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />
              <Button variant="contained" onClick={handleAddComment} sx={{ alignSelf: 'flex-start', borderRadius: 2 }}>
                Post Comment
              </Button>
            </Stack>
          </CardContent>
        </Card>

        <Card variant="outlined" sx={{ borderRadius: 2 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={800} gutterBottom>
              Comments ({safeComments.length})
            </Typography>
            <Stack spacing={3}>
              {topLevel.map((comment) => (
                <Box key={comment.id}>
                  <Stack spacing={1}>
                    <Stack direction="row" spacing={1} alignItems="center">
                        <Avatar
                          sx={{
                            width: 34,
                            height: 34,
                            bgcolor: pickColor(comment.author),
                            color: 'primary.contrastText',
                          }}
                        >
                          {comment.author.slice(0, 2).toUpperCase()}
                        </Avatar>
                      <Box>
                        <Typography fontWeight={700}>{comment.author}</Typography>
                        <Typography color="text.secondary" variant="body2">
                          {formatDate(comment.createdAt)}
                        </Typography>
                      </Box>
                    </Stack>
                    <Typography>{comment.content}</Typography>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Button
                        size="small"
                        variant="text"
                        onClick={() => setReplyTarget(comment.id)}
                        sx={{ textTransform: 'none', px: 0.5 }}
                      >
                        Reply
                      </Button>
                    </Stack>
                    {replyTarget === comment.id && (
                      <Stack spacing={1} sx={{ mt: 1 }}>
                        <TextField
                          size="small"
                          multiline
                          minRows={2}
                          placeholder="Write a reply..."
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                        />
                        <Stack direction="row" spacing={1}>
                          <Button variant="contained" size="small" onClick={() => handleAddReply(comment.id)}>
                            Reply
                          </Button>
                          <Button
                            variant="text"
                            size="small"
                            onClick={() => {
                              setReplyTarget(null)
                              setReplyText('')
                            }}
                          >
                            Cancel
                          </Button>
                        </Stack>
                      </Stack>
                    )}
                    {repliesByParent[comment.id]?.length && (
                      <Stack spacing={2} sx={{ mt: 1, borderLeft: '2px solid', borderColor: 'divider', pl: 2 }}>
                        {repliesByParent[comment.id].map((reply) => (
                          <Box key={reply.id}>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Avatar
                                sx={{
                                  width: 30,
                                  height: 30,
                                  bgcolor: pickColor(reply.author),
                                  color: 'primary.contrastText',
                                }}
                              >
                                {reply.author.slice(0, 2).toUpperCase()}
                              </Avatar>
                              <Box>
                                <Typography fontWeight={700}>{reply.author}</Typography>
                                <Typography color="text.secondary" variant="body2">
                                  {formatDate(reply.createdAt)}
                                </Typography>
                              </Box>
                            </Stack>
                            <Typography>{reply.content}</Typography>
                          </Box>
                        ))}
                      </Stack>
                    )}
                  </Stack>
                  <Divider sx={{ mt: 2 }} />
                </Box>
              ))}
              {topLevel.length === 0 && (
                <Typography color="text.secondary">No comments yet. Be the first to share your thoughts.</Typography>
              )}
              {hasMoreComments ? (
                <Box ref={loadMoreRef} sx={{ textAlign: 'center', py: 1 }}>
                  {loadingComments ? <Typography color="text.secondary">Loading more comments...</Typography> : null}
                </Box>
              ) : null}
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Container>
  )
}

export default PostDetailScreen
