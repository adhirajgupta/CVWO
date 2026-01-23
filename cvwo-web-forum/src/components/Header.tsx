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
	Modal,
	SvgIcon,
	Tab,
	Tabs,
	Toolbar,
	Typography,
	useMediaQuery,
	useTheme,
} from '@mui/material'
import { useLocation, useNavigate } from 'react-router'
import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { AUTH_EVENT } from '../utils/events'
import { avatarColor } from '../utils/color'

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
	const { user, logout } = useAuth()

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


	const [drawerOpen, setDrawerOpen] = useState(false)
	const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null)
	const [showProfile, setShowProfile] = useState(false)
	const validTabs = useMemo(() => new Set(['/', '/my-topics', '/my-posts', '/my-comments']), [])
	const normalizePath = (path: string) => {
		if (path.startsWith('/topics/')) return '/'
		if (path === '/drafts') return '/'
		return validTabs.has(path) ? path : '/'
	}
	const [activeNav, setActiveNav] = useState<string>(location.pathname);

	useEffect(() => {
		setActiveNav((prev) => (prev === location.pathname ? prev : location.pathname))
	}, [location.pathname])


	const handleNavigate = (path: string) => {
		navigate(path)
		setActiveNav(path)
	}

	const handleCreate = () => {
		if (location.pathname.startsWith('/topics/')) {
			const parts = location.pathname.split('/').filter(Boolean)
			const topicId = parts[1]
			if (topicId) {
				navigate(`/topics/${topicId}/new-post`)
				return
			}
		}
		navigate('/editor/topic')
	}

	const handleBack = () => {
		if (window.history.length > 1) {
			navigate(-1)
		} else {
			navigate('/')
		}
	}

	const isHome = () => {
		const p = location.pathname
		return p === '/' || p.startsWith('/my-') || p === '/drafts'
	}


	const renderCreateButton = () =>
		isCompactCreate ? (
			<IconButton
				color="primary"
				aria-label="Create"
				onClick={handleCreate}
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
				onClick={handleCreate}
				sx={{ textTransform: 'none', borderRadius: 2, px: 2.25 }}
			>
				{location.pathname.startsWith('/topics/') ? 'Create Post' : 'Create Topic'}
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
								value={normalizePath(activeNav)}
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
									))
								}
							</Tabs>
						)}
						{renderCreateButton()}
						<IconButton
							onClick={(event) => {
								setMenuAnchor(event.currentTarget)
							}}
							sx={{ padding: 0 }}
							aria-label="profile menu"
						>
							<Avatar
								sx={{
									width: 36,
									height: 36,
									bgcolor: avatarColor(user?.username),
									color: 'white',
								}}
							>
								{user?.username ? user.username.slice(0, 2).toUpperCase() : '??'}
							</Avatar>
						</IconButton>
					</Box>
				</Toolbar>
			</AppBar>

			<Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
				<Box sx={{ width: 260, p: 2, bgcolor: 'background.default', height: '100%' }}>
					<Typography variant="h6" fontWeight={700} sx={{ mb: 1.5 }}>
						Menu
					</Typography>
					<Divider sx={{ mb: 1.5 }} />
					<List sx={{ gap: 0.5, display: 'flex', flexDirection: 'column' }}>
						{navItems.map((item) => (
							<ListItemButton
								key={item.path}
								selected={activeNav === item.path}
								onClick={() => {
									handleNavigate(item.path)
									setDrawerOpen(false)
								}}
								sx={{
									borderRadius: 2,
									'&.Mui-selected': {
										bgcolor: 'primary.light',
										color: 'primary.contrastText',
										'& .MuiListItemText-root': { color: 'primary.contrastText' },
									},
								}}
							>
								<ListItemText primary={item.label} />
							</ListItemButton>
						))}
					</List>
				</Box>
			</Drawer>

			<Menu
				anchorEl={menuAnchor}
				open={Boolean(menuAnchor)}
				onClose={() => setMenuAnchor(null)}
				anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
				transformOrigin={{ vertical: 'top', horizontal: 'right' }}
			>
				{user
					? ([
						<MenuItem
							key="profile"
							onClick={() => {
								setMenuAnchor(null)
								setShowProfile(true)
							}}
						>
							Profile
						</MenuItem>,

						<MenuItem
							key="logout"
							onClick={() => {
								logout()
								setMenuAnchor(null)
								navigate('/')
							}}
						>
							Logout
						</MenuItem>
					])

					: (
						<MenuItem
							onClick={() => {
								setMenuAnchor(null)
								navigate('/')
								setTimeout(() => {
									window.dispatchEvent(new Event(AUTH_EVENT))
								}, 0)
							}}
						>
							Sign in
						</MenuItem>
					)}
			</Menu>

			<Modal
				open={showProfile}
				onClose={() => setShowProfile(false)}
				sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}
			>
				<Box
					sx={{
						bgcolor: 'background.paper',
						borderRadius: 2,
						boxShadow: 24,
						p: 3,
						width: '100%',
						maxWidth: 420,
					}}
				>
					<Typography variant="h6" fontWeight={700} textAlign="center" gutterBottom>
						Profile
					</Typography>
					<Typography variant="body2" color="text.secondary" sx={{ mb: 2, textAlign: 'center' }}>
						Logged in as <strong>{user?.username ?? 'Guest'}</strong>
					</Typography>
					<Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
						<Box>
							<Typography variant="caption" color="text.secondary">
								Username
							</Typography>
							<Typography variant="body1" fontWeight={700}>
								{user?.username ?? 'Guest'}
							</Typography>
						</Box>

					</Box>
					<Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
						<Button variant="contained" onClick={() => setShowProfile(false)} sx={{ textTransform: 'none' }}>
							Close
						</Button>
					</Box>
				</Box>
			</Modal>
		</>
	)
}

export default Header


