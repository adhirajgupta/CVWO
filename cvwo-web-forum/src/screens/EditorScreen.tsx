import { Alert, Stack, Dialog, DialogTitle, DialogContent, DialogActions, CircularProgress, Button, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { createPost, fetchPost, updatePost } from '../api/forum'
import { useAuth } from '../context/AuthContext'
import BaseEditor from './BaseEditor'

const EditorScreen = () => {
  const { topicId } = useParams()
  const { postId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [initial, setInitial] = useState<{ title: string; content: string } | null>(null)
  const [publishDialogOpen, setPublishDialogOpen] = useState(false)
  const [publishStatus, setPublishStatus] = useState<'idle' | 'working' | 'success' | 'error'>('idle')
  const [redirectTarget, setRedirectTarget] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const load = async () => {
      if (!postId) return
      setLoading(true)
      try {
        const post = await fetchPost(postId)
        if (!active) return
        setInitial({ title: post.heading, content: post.content })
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

  const doCreate = async (data: { title: string; content: string }, publish: boolean) => {
    setError(null)
    setSuccess(null)
    if (!user) {
      setError('Please sign in to create a post.')
      setLoading(false)
      return
    }
    if (!topicId) {
      setError('Missing topic. Open this editor from a topic.')
      return
    }
    if (!data.title.trim() || !data.content.trim()) {
      setError('Title and content are required.')
      return
    }
    setLoading(true)
    try {
      if (publish) {
        setPublishDialogOpen(true)
        setPublishStatus('working')
      }

      const post = postId
        ? await updatePost({
          postId,
          heading: data.title.trim(),
          content: data.content.trim(),
          publish,
        })
        : await createPost({
          topicId,
          userId: user.userId,
          heading: data.title.trim(),
          content: data.content.trim(),
          publish,
        })

      if (publish) {
        setPublishStatus('success')
        setRedirectTarget(`/topics/${post.topicId}/posts/${post.id}`)
      } else {
        setSuccess('Draft saved.')
        setTimeout(() => navigate('/drafts'), 800)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create post')
      if (publish) setPublishStatus('error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <BaseEditor
        titleLabel="Post title"
        contentLabel="Content"
        heading="Write a Post"
        subheading="Draft with basic tools, highlights, and images."
        primaryActionLabel="Save Draft"
        secondaryActionLabel="Publish"
        primaryLoading={loading}
        initialValue={initial || undefined}
        onPrimary={(data) => doCreate(data, false)}
        onSecondary={(data) => doCreate(data, true)}
        status={
          <Stack spacing={1}>
            {error ? <Alert severity="error">{error}</Alert> : null}
            {success ? <Alert severity="success">{success}</Alert> : null}
          </Stack>
        }
      />

      <Dialog open={publishDialogOpen} onClose={publishStatus === 'working' ? undefined : () => setPublishDialogOpen(false)}>
        <DialogTitle>{publishStatus === 'success' ? 'Post published' : 'Publishing post...'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 300 }}>
          {publishStatus === 'working' ? <CircularProgress size={20} /> : null}
          <Typography>
            {publishStatus === 'working'
              ? 'Please wait while we publish your post.'
              : publishStatus === 'success'
                ? 'Your post is live.'
                : 'Failed to publish.'}
          </Typography>
        </DialogContent>
        {publishStatus !== 'working' ? (
          <DialogActions>
            <Button
              variant="contained"
              onClick={() => {
                setPublishDialogOpen(false)
                if (publishStatus === 'success' && redirectTarget) {
                  navigate(redirectTarget, { replace: true })
                }
              }}
            >
              OK
            </Button>
          </DialogActions>
        ) : null}
      </Dialog>
    </>
  )
}

export default EditorScreen
