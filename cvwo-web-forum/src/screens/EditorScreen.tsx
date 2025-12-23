import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { useState } from 'react'

const EditorScreen = () => {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [format, setFormat] = useState<string[]>([])

  const appendText = (text: string) => {
    setContent((prev) => `${prev}${prev.endsWith('\n') || prev === '' ? '' : ' '}${text}`)
  }

  const handleAddImage = () => {
    if (!imageUrl.trim()) return
    appendText(`![Image](${imageUrl.trim()})`)
    setImageUrl('')
  }

  const handleFormat = (_: unknown, newFormats: string[]) => {
    setFormat(newFormats)
  }

  const handleSaveDraft = () => {
    console.log('Draft saved', { title, content })
  }

  return (
    <Container maxWidth="md" sx={{ py: { xs: 6, md: 8 } }}>
      <Stack spacing={3}>
        <Stack spacing={0.5}>
          <Typography variant="h4" fontWeight={800}>
            Write a Post
          </Typography>
          <Typography color="text.secondary">Draft with basic tools, highlights, and images.</Typography>
        </Stack>

        <Card variant="outlined" sx={{ borderRadius: 2 }}>
          <CardContent>
            <Stack spacing={3}>
              <TextField
                label="Title"
                fullWidth
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Give your post a clear title"
              />

              <Stack spacing={1}>
                <Typography variant="subtitle2" fontWeight={700}>
                  Formatting
                </Typography>
                <ToggleButtonGroup value={format} onChange={handleFormat} size="small" sx={{ flexWrap: 'wrap' }}>
                  <ToggleButton value="bold" onClick={() => appendText('**bold text**')}>
                    Bold
                  </ToggleButton>
                  <ToggleButton value="italic" onClick={() => appendText('_italic text_')}>
                    Italic
                  </ToggleButton>
                  <ToggleButton value="highlight" onClick={() => appendText('==highlighted text==')}>
                    Highlight
                  </ToggleButton>
                  <ToggleButton value="list" onClick={() => appendText('- bullet item')}>
                    Bullet
                  </ToggleButton>
                  <ToggleButton value="quote" onClick={() => appendText('> quoted text')}>
                    Quote
                  </ToggleButton>
                </ToggleButtonGroup>
              </Stack>

              <Stack spacing={1}>
                <Typography variant="subtitle2" fontWeight={700}>
                  Add Image
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  <TextField
                    fullWidth
                    placeholder="https://example.com/image.jpg"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                  />
                  <Button variant="contained" onClick={handleAddImage} sx={{ borderRadius: 2, minWidth: 160 }}>
                    Insert Image
                  </Button>
                </Stack>
              </Stack>

              <TextField
                label="Content"
                multiline
                minRows={10}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your post..."
              />

              <Stack direction="row" spacing={1.5}>
                <Button variant="contained" onClick={handleSaveDraft} sx={{ borderRadius: 2 }}>
                  Save Draft
                </Button>
                <Button variant="outlined" sx={{ borderRadius: 2 }}>
                  Publish Placeholder
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        <Card variant="outlined" sx={{ borderRadius: 2 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={800} gutterBottom>
              Preview
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Stack spacing={1.5}>
              <Typography variant="h5" fontWeight={800}>
                {title || 'Untitled draft'}
              </Typography>
              <Typography color="text.secondary" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>
                {content || 'Start typing to see a preview of your post.'}
              </Typography>
              {content.includes('![') && (
                <Typography variant="caption" color="text.secondary">
                  Images will appear here once uploaded.
                </Typography>
              )}
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Container>
  )
}

export default EditorScreen
