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
import { ReactNode, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { marked } from 'marked'

type BaseEditorProps = {
  titleLabel: string
  contentLabel: string
  heading: string
  subheading: string
  primaryActionLabel: string
  secondaryActionLabel?: string
  primaryLoading?: boolean
  onPrimary: (data: { title: string; content: string }) => void
  onSecondary?: (data: { title: string; content: string }) => void
  extraFields?: ReactNode
  status?: ReactNode
  initialValue?: { title: string; content: string }
}

const BaseEditor = ({
  titleLabel,
  contentLabel,
  heading,
  subheading,
  primaryActionLabel,
  secondaryActionLabel,
  primaryLoading,
  onPrimary,
  onSecondary,
  extraFields,
  status,
  initialValue,
}: BaseEditorProps) => {
  const [title, setTitle] = useState(initialValue?.title ?? '')
  const [content, setContent] = useState(initialValue?.content ?? '')
  const [imageUrl, setImageUrl] = useState('')
  const [format, setFormat] = useState<string[]>([])
  const contentRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null)
  const prefersReduced = useReducedMotion()

  useEffect(() => {
    if (initialValue) {
      setTitle(initialValue.title)
      setContent(initialValue.content)
    }
  }, [initialValue?.title, initialValue?.content])

  const applyTransform = (
    transform: (
      value: string,
      selection: { start: number; end: number },
    ) => { text: string; selectionStart?: number; selectionEnd?: number },
  ) => {
    const input = contentRef.current as HTMLTextAreaElement | null
    if (!input) {
      setContent((prev) => transform(prev, { start: prev.length, end: prev.length }).text)
      return
    }
    const { selectionStart, selectionEnd, value } = input
    const next = transform(value, { start: selectionStart, end: selectionEnd })
    setContent(next.text)
    requestAnimationFrame(() => {
      input.focus()
      const start = next.selectionStart ?? selectionStart
      const end = next.selectionEnd ?? next.selectionStart ?? selectionEnd
      input.setSelectionRange(start, end)
    })
  }

  const wrapSelection = (before: string, after: string, placeholder: string) => {
    applyTransform((value, { start, end }) => {
      const hasSelection = start !== end
      const selected = hasSelection ? value.slice(start, end) : placeholder
      const wrapped = `${before}${selected}${after}`
      const text = `${value.slice(0, start)}${wrapped}${value.slice(end)}`
      const cursorStart = start + before.length
      const cursorEnd = cursorStart + selected.length
      return { text, selectionStart: cursorStart, selectionEnd: cursorEnd }
    })
  }

  const prefixLines = (prefix: string) => {
    applyTransform((value, { start, end }) => {
      const before = value.slice(0, start)
      const target = value.slice(start, end)
      const after = value.slice(end)
      if (target.length === 0) {
        const text = `${before}${prefix}${after}`
        const cursor = start + prefix.length
        return { text, selectionStart: cursor, selectionEnd: cursor }
      }
      const lines = target.split('\n')
      const prefixed = lines.map((line) => (line.startsWith(prefix) ? line : `${prefix}${line}`)).join('\n')
      const text = `${before}${prefixed}${after}`
      const base = start + prefixed.length
      return { text, selectionStart: base, selectionEnd: base }
    })
  }

  const handleAddImage = () => {
    let url = imageUrl.trim()
    if (!url) {
      const prompted = window.prompt('Enter image URL')
      if (prompted) {
        url = prompted.trim()
      }
    }
    if (!url) return
    applyTransform((value, { end }) => {
      const spacer = value.endsWith('\n') ? '\n' : '\n\n'
      const img = `![Image](${url})`
      const text = `${value}${spacer}${img}\n\n`
      const cursor = end + spacer.length + img.length + 2
      return { text, selectionStart: cursor, selectionEnd: cursor }
    })
    setImageUrl('')
  }

  const handleFormat = (_: unknown, newFormats: string[]) => {
    setFormat(newFormats)
  }

  const handlePrimary = () => onPrimary({ title, content })
  const handleSecondary = () => onSecondary?.({ title, content })

  return (
    <Container maxWidth="md" sx={{ py: { xs: 6, md: 8 } }}>
      <Stack spacing={3}>
        <Stack spacing={0.5}>
          <Typography variant="h4" fontWeight={800}>
            {heading}
          </Typography>
          <Typography color="text.secondary">{subheading}</Typography>
        </Stack>

        <Card variant="outlined" sx={{ borderRadius: 2 }}>
          <CardContent>
            <Stack spacing={3}>
              <TextField
                label={titleLabel}
                fullWidth
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={`Enter ${titleLabel.toLowerCase()}`}
              />

              {extraFields}
              {status}

              <Stack spacing={1}>
                <Typography variant="subtitle2" fontWeight={700}>
                  Formatting
                </Typography>
                <ToggleButtonGroup value={format} onChange={handleFormat} size="small" sx={{ flexWrap: 'wrap' }}>
                  <ToggleButton
                    value="bold"
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => wrapSelection('**', '**', 'bold text')}
                  >
                    Bold
                  </ToggleButton>
                  <ToggleButton
                    value="italic"
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => wrapSelection('_', '_', 'italic text')}
                  >
                    Italic
                  </ToggleButton>
                  <ToggleButton
                    value="highlight"
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => wrapSelection('==', '==', 'highlighted text')}
                  >
                    Highlight
                  </ToggleButton>
                  <ToggleButton
                    value="list"
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => prefixLines('- ')}
                  >
                    Bullet
                  </ToggleButton>
                  <ToggleButton
                    value="quote"
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => prefixLines('> ')}
                  >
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
                    helperText="Paste an image URL then click Insert Image"
                  />
                  <Button variant="contained" onClick={handleAddImage} sx={{ borderRadius: 2, minWidth: 160 }}>
                    Insert Image
                  </Button>
                </Stack>
              </Stack>

              <TextField
                label={contentLabel}
                multiline
                minRows={10}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={`Write your ${contentLabel.toLowerCase()}...`}
                inputRef={contentRef}
              />

              <Stack direction="row" spacing={1.5}>
                <Button
                  component={prefersReduced ? undefined : motion.button}
                  whileHover={prefersReduced ? undefined : { scale: 1.02 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                  variant="contained"
                  onClick={handlePrimary}
                  sx={{ borderRadius: 2 }}
                  disabled={primaryLoading}
                >
                  {primaryLoading ? 'Working...' : primaryActionLabel}
                </Button>
                {secondaryActionLabel ? (
                  <Button
                    component={prefersReduced ? undefined : motion.button}
                    whileHover={prefersReduced ? undefined : { scale: 1.02 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                    variant="outlined"
                    onClick={handleSecondary}
                    sx={{ borderRadius: 2 }}
                    disabled={primaryLoading}
                  >
                    {secondaryActionLabel}
                  </Button>
                ) : null}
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
              <Box
                sx={{
                  color: 'text.secondary',
                  lineHeight: 1.7,
                  '& img': { maxWidth: '100%', display: 'block', borderRadius: 2, my: 2 },
                  '& p': { mb: 1.25 },
                }}
                dangerouslySetInnerHTML={{
                  __html:
                    content.trim().length === 0
                      ? `Start typing to see a preview of your ${contentLabel.toLowerCase()}.`
                      : marked.parse(content),
                }}
              />
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Container>
  )
}

export default BaseEditor
