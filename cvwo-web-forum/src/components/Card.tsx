import { Card, CardActionArea, CardContent, Typography } from '@mui/material'

type TopicCardProps = {
  title: string
  description: string
  meta?: string
  onClick?: () => void
}

const TopicCard = ({ title, description, meta, onClick }: TopicCardProps) => (
  <Card
    elevation={2}
    sx={{
      borderRadius: 2,
      border: '1px solid',
      borderColor: 'divider',
      bgcolor: 'background.paper',
      height: '50%',
      transition: 'transform 120ms ease, box-shadow 120ms ease',
      '&:hover': {
        boxShadow: 4,
        transform: 'translateY(-2px)',
      },
    }}
  >
    <CardActionArea onClick={onClick} sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="h6" fontWeight={700} gutterBottom>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: meta ? 1.5 : 0 }}>
          {description}
        </Typography>
        {meta && (
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            {meta}
          </Typography>
        )}
      </CardContent>
    </CardActionArea>
  </Card>
)

export default TopicCard
