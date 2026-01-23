import { Box, Container, Grid, Stack, TextField, Typography } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import { ChangeEvent } from 'react'

type HomeHeroProps = {
  heroImageUrl: string
  onSearchChange?: (value: string) => void
}


const HomeHero = ({ heroImageUrl, onSearchChange }: HomeHeroProps) => {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onSearchChange?.(e.target.value)
  }

  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        bgcolor: '#0f0f10',
        color: 'white',
        py: { xs: 6, md: 8 },
      }}
    >
      {/* Subtle glow blobs */}
      <Box
        sx={{
          position: 'absolute',
          top: '-120px',
          left: '-80px',
          width: 280,
          height: 280,
          borderRadius: '50%',
          background: 'radial-gradient(circle at center, rgba(255,255,255,0.12), rgba(255,255,255,0))',
          filter: 'blur(30px)',
          pointerEvents: 'none',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: '-140px',
          right: '-100px',
          width: 320,
          height: 320,
          borderRadius: '50%',
          background: 'radial-gradient(circle at center, rgba(15,118,110,0.18), rgba(15,118,110,0))',
          filter: 'blur(30px)',
          pointerEvents: 'none',
        }}
      />

      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        <Grid container spacing={4} alignItems="center">
          <Grid item xs={12} md={6}>
            <Stack spacing={2}>
              <Typography variant="subtitle2" sx={{ letterSpacing: 1.2, color: 'rgba(255,255,255,0.7)' }}>
                CVWO COMMUNITY FORUM
              </Typography>
              <Typography variant="h3" fontWeight={800} sx={{ lineHeight: 1.1 }}>
                Find answers. Share solutions.
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.8)', maxWidth: 540 }}>
                Search the community and explore topics—fast, clean, and focused.
              </Typography>
              <Box sx={{padding:5}}>

              </Box>
              {/* <TextField
                placeholder="Search the community..."
                onChange={handleChange}
                fullWidth
                InputProps={{
                  startAdornment: (
                    <SearchIcon sx={{ color: 'rgba(255,255,255,0.7)', mr: 1 }} fontSize="medium" />
                  ),
                  sx: {
                    borderRadius: 999,
                    bgcolor: 'rgba(255,255,255,0.08)',
                    backdropFilter: 'blur(14px)',
                    WebkitBackdropFilter: 'blur(14px)',
                    border: '1px solid rgba(255,255,255,0.18)',
                    color: 'white',
                    boxShadow: '0 10px 35px rgba(0,0,0,0.35)',
                    '& input': {
                      color: 'white',
                      '::placeholder': { color: 'rgba(255,255,255,0.65)' },
                    },
                    '& fieldset': { border: 'none' },
                  },
                }}
                variant="outlined"
              /> */}
            </Stack>
          </Grid>
   
        </Grid>
      </Container>
    </Box>
  )
}

export default HomeHero
