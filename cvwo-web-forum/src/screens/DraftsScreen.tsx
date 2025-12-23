import { Button, Card, CardActions, CardContent, Container, Grid, Stack, Typography } from '@mui/material'
import { useNavigate } from 'react-router'
import { drafts } from '../data/drafts'

const DraftsScreen = () => {
  const navigate = useNavigate()

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
      <Stack spacing={3}>
        <Stack spacing={0.5}>
          <Typography variant="h4" fontWeight={800}>
            Drafts
          </Typography>
          <Typography color="text.secondary">Pick up where you left off.</Typography>
        </Stack>

        <Grid container spacing={3}>
          {drafts.map((draft) => (
            <Grid item xs={12} md={6} lg={4} key={draft.id}>
              <Card variant="outlined" sx={{ borderRadius: 2, height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" fontWeight={700} gutterBottom noWrap>
                    {draft.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ minHeight: 48 }}>
                    {draft.excerpt}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5 }}>
                    Updated {draft.updatedAt}
                  </Typography>
                </CardContent>
                <CardActions sx={{ px: 2, pb: 2 }}>
                  <Button variant="contained" size="small" onClick={() => navigate('/editor')}>
                    Continue Writing
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Stack>
    </Container>
  )
}

export default DraftsScreen
