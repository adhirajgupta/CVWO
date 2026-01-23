import { useState } from 'react'
import BaseEditor from './BaseEditor'
import { createTopic } from '../api/forum'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router'
import { Alert, CircularProgress, Stack } from '@mui/material'

const TopicEditorScreen = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleCreateTopic = async (data: { title: string; content: string }) => {
    setError(null)
    setSuccess(null)
    setLoading(true)
    if (!user) {
      setError('Please sign up or log in before creating a topic.')
      setLoading(false)
      return
    }
    if (!data.title.trim()) {
      setError('Topic name is required.')
      setLoading(false)
      return
    }
    try {
      const topic = await createTopic({ name: data.title.trim(), description: data.content.trim(), userId: user.userId })
      setSuccess(`Created topic "${topic.name}".`)
      setTimeout(() => navigate('/'), 800)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create topic')
    } finally {
      setLoading(false)
    }
  }

  return (
    <BaseEditor
      titleLabel="Topic name"
      contentLabel="Description"
      heading="Create a Topic"
      subheading="Name your topic and describe what goes here."
      primaryActionLabel="Create Topic"
      onPrimary={handleCreateTopic}
      primaryLoading={loading}
      extraFields={
        <Stack spacing={1}>
          {loading && (
            <Stack direction="row" spacing={1} alignItems="center">
              <CircularProgress size={18} />
              <span>Creating topic...</span>
            </Stack>
          )}
        </Stack>
      }
      status={
        <Stack spacing={1}>
          {error ? <Alert severity="error">{error}</Alert> : null}
          {success ? <Alert severity="success">{success}</Alert> : null}
        </Stack>
      }
    />
  )
}

export default TopicEditorScreen
