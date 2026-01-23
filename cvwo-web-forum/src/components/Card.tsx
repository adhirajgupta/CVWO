import { Box, Card, CardActionArea, CardContent, Stack, Typography } from '@mui/material'
import { renderMarkdown } from '../utils/markdown'

type TopicCardProps = {
  title: string
  description: string
  meta?: string
  creator?: string
  onClick?: () => void
}

const TopicCard = ({ title, description, meta, creator, onClick }: TopicCardProps) => (
  <Card
    elevation={2}
    sx={{
      borderRadius: 2,
      border: '1px solid',
      borderColor: 'divider',
      bgcolor: 'background.paper',
      transition: 'transform 120ms ease, box-shadow 120ms ease',
      '&:hover': {
        boxShadow: 6,
        transform: 'translateY(-2px)',
      },
    }}
  >
    <CardActionArea onClick={onClick} sx={{ height: '100%' }}>
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, height: '100%' }}>
        <div>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            {title}
          </Typography>
          <Box
            sx={{
              color: 'text.secondary',
              lineHeight: 1.5,
              '& strong': { fontWeight: 700 },
              '& em': { fontStyle: 'italic' },
            }}
            dangerouslySetInnerHTML={{ __html: renderMarkdown(description) || description }}
          />
        </div>
        <div style={{ flex: 1 }} />
        <Stack direction="row" alignItems="center" justifyContent="space-between" color="text.secondary">
          {meta ? (
            <Typography variant="caption" sx={{ fontWeight: 600 }}>
              {meta}
            </Typography>
          ) : (
            <span />
          )}
          {creator ? (
            <Typography variant="caption" sx={{ fontWeight: 600 }}>
              {creator}
            </Typography>
          ) : null}
        </Stack>
      </CardContent>
    </CardActionArea>
  </Card>
)

export default TopicCard
