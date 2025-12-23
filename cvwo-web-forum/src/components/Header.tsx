import { useMemo, useState } from 'react'
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Menu,
  MenuItem,
  SvgIcon,
  Tab,
  Tabs,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useLocation, useNavigate } from 'react-router'

type HeaderProps = {
  title: string
}

const MenuGlyph = (props: any) => (
  <SvgIcon {...props}>
    <path d="M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z" />
  </SvgIcon>
)

const PlusGlyph = (props: any) => (
  <SvgIcon {...props}>
    <path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6V5z" />
  </SvgIcon>
)

const BackGlyph = (props: any) => (
  <SvgIcon {...props}>
    <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
  </SvgIcon>
)

const Header = ({ title }: HeaderProps) => {
  const theme = useTheme()
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'))
  const isCompactCreate = useMediaQuery(theme.breakpoints.down('sm'))
  const navigate = useNavigate()
  const location = useLocation()

  const navItems = useMemo(
    () => [
      { label: 'Home', path: '/', showInTabs: true },
      { label: 'My Topics', path: '/my-topics', showInTabs: true },
      { label: 'My Posts', path: '/my-posts', showInTabs: true },
      { label: 'My Comments', path: '/my-comments', showInTabs: true },
      { label: 'Drafts', path: '/drafts', showInTabs: false },
    ],
    [],
  )

  const activeNav = navItems.find((item) => location.pathname.startsWith(item.path))?.path ?? false

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null)


  const handleNavigate = (path: string) => {
    navigate(path)
  }

  const handleCreateTopic = () => {
    navigate('/editor')
  }

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1)
    } else {
      navigate('/')
    }
  }

  const isHome = () => {  
    console.log("Current path:", location.pathname); // Debugging line
    return location.pathname === '/'
  }


  const renderCreateButton = () =>
    isCompactCreate ? (
      <IconButton
        color="primary"
        aria-label="Create Topic"
        onClick={handleCreateTopic}
        size="small"
        sx={{ border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}
      >
        <PlusGlyph fontSize="small" />
      </IconButton>
    ) : (
      <Button
        variant="contained"
        color="primary"
        startIcon={<PlusGlyph />}
        onClick={handleCreateTopic}
        sx={{ textTransform: 'none', borderRadius: 2, px: 2.25 }}
      >
        Create Topic
      </Button>
    )

  return (
    <>
      <AppBar
        position="sticky"
        color="inherit"
        elevation={0}
        sx={{
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
        }}
      >
        <Toolbar
          sx={{
            display: 'grid', 
            gridTemplateColumns: 'auto 1fr auto',
            alignItems: 'center',
            gap: { xs: 1, sm: 2 },
            minHeight: 72,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {!isHome() ? (
              <IconButton edge="start" color="inherit" aria-label="back" onClick={handleBack} sx={{ mr: { xs: 0, sm: 1 } }}>
                <BackGlyph />
              </IconButton>
            ) : (
              <IconButton
                edge="start"
                color="inherit"
                aria-label="menu"
                onClick={() => setDrawerOpen(true)}
                sx={{ mr: { xs: 0, sm: 1 } }}
              >
                <MenuGlyph />
              </IconButton>
            )}
          </Box>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              minWidth: 0,
            }}
          >
            <Typography
              variant="h6"
              component="div"
              noWrap={!isDesktop}
              sx={{ fontWeight: 700, textAlign: 'center' }}
            >
              {title}
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: { xs: 1, sm: 1.5 },
              minWidth: 0,
            }}
          >
            {isDesktop && (
              <Tabs
                value={activeNav}
                onChange={(_, value) => handleNavigate(value as string)}
                textColor="primary"
                indicatorColor="primary"
                aria-label="navigation tabs"
                sx={{
                  '& .MuiTab-root': {
                    minHeight: 48,
                    textTransform: 'none',
                    fontWeight: 600,
                  },
                }}
              >
                {navItems
                  .filter((item) => item.showInTabs)
                  .map((item) => (
                    <Tab key={item.path} value={item.path} label={item.label} />
                  ))}
              </Tabs>
            )}
            {renderCreateButton()}
            <IconButton
              onClick={(event) => setMenuAnchor(event.currentTarget)}
              sx={{ padding: 0 }}
              aria-label="profile menu"
            >
              <Avatar sx={{ width: 36, height: 36 }}>A</Avatar>
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 260, p: 2 }}>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
            Menu
          </Typography>
          <Divider sx={{ mb: 1 }} />
          <List>
            {navItems.map((item) => (
              <ListItemButton
                key={item.path}
                selected={activeNav === item.path}
                onClick={() => {
                  handleNavigate(item.path)
                  setDrawerOpen(false)
                }}
              >
                <ListItemText primary={item.label} />
              </ListItemButton>
            ))}
          </List>
          <Divider sx={{ mt: 1, mb: 1 }} />
          <Button
            variant="outlined"
            fullWidth
            startIcon={<PlusGlyph />}
            onClick={() => {
              handleCreateTopic()
              setDrawerOpen(false)
            }}
            sx={{ textTransform: 'none', borderRadius: 2 }}
          >
            Create Topic
          </Button>
        </Box>
      </Drawer>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuItem onClick={() => setMenuAnchor(null)}>Profile</MenuItem>
        <MenuItem onClick={() => setMenuAnchor(null)}>Settings</MenuItem>
        <MenuItem onClick={() => setMenuAnchor(null)}>Logout</MenuItem>
      </Menu>
    </>
  )
}

export default Header
