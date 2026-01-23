import { ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { Box, Container, Typography } from '@mui/material'
import Header from '../components/Header'
import TopicScreen from '../screens/TopicScreen'
import TopicDetailScreen from '../screens/TopicDetailScreen'
import PostDetailScreen from '../screens/PostDetailScreen'
import DraftsScreen from '../screens/DraftsScreen'
import EditorScreen from '../screens/EditorScreen'
import TopicEditorScreen from '../screens/TopicEditorScreen'
import MyTopicsScreen from '../screens/MyTopicsScreen'
import MyPostsScreen from '../screens/MyPostsScreen'
import MyCommentsScreen from '../screens/MyCommentsScreen'
import { AnimatePresence, useReducedMotion } from 'framer-motion'
import { MotionBox, fadeInVariants } from '../components/motion'

type PageLayoutProps = {
  title: string
  children: ReactNode
}

const PageLayout = ({ title, children }: PageLayoutProps) => (
  <Box sx={{ minHeight: '100vh', bgcolor: '#f7f7f8' }}>
    <Header title={title} />
    <Box component="main">{children}</Box>
  </Box>
)

type PlaceholderProps = {
  heading: string
  copy: string
}

const Placeholder = ({ heading, copy }: PlaceholderProps) => (
  <Container maxWidth="lg" sx={{ py: 8 }}>
    <Typography variant="h4" fontWeight={700} gutterBottom>
      {heading}
    </Typography>
    <Typography color="text.secondary">{copy}</Typography>
  </Container>
)

const Navigation = () => {
  const location = useLocation()
  const prefersReduced = useReducedMotion()

  return (
    <AnimatePresence mode="wait">
      <MotionBox
        key={location.pathname}
        variants={fadeInVariants}
        initial="hidden"
        animate="visible"
        exit="hidden"
        transition={prefersReduced ? { duration: 0 } : { duration: 0.2, ease: 'easeOut' }}
      >
        <Routes location={location}>
          <Route
            path="/"
            element={
              <PageLayout title="Forum">
                <TopicScreen />
              </PageLayout>
            }
          />
          <Route
            path="/topics/:topicId"
            element={
              <PageLayout title="Topic">
                <TopicDetailScreen />
              </PageLayout>
            }
          />
          <Route
            path="/topics/:topicId/posts/:postId"
            element={
              <PageLayout title="Post">
                <PostDetailScreen />
              </PageLayout>
            }
          />
          <Route
            path="/topics/:topicId/posts/:postId/edit"
            element={
              <PageLayout title="Edit Post">
                <EditorScreen />
              </PageLayout>
            }
          />
          <Route
            path="/topics/:topicId/new-post"
            element={
              <PageLayout title="Editor">
                <EditorScreen />
              </PageLayout>
            }
          />
          <Route
            path="/editor/topic"
            element={
              <PageLayout title="Create Topic">
                <TopicEditorScreen />
              </PageLayout>
            }
          />
          <Route
            path="/drafts"
            element={
              <PageLayout title="Drafts">
                <DraftsScreen />
              </PageLayout>
            }
          />
          <Route
            path="/my-topics"
            element={
              <PageLayout title="My Topics">
                <MyTopicsScreen />
              </PageLayout>
            }
          />
          <Route
            path="/my-posts"
            element={
              <PageLayout title="My Posts">
                <MyPostsScreen />
              </PageLayout>
            }
          />
          <Route
            path="/my-comments"
            element={
              <PageLayout title="My Comments">
                <MyCommentsScreen />
              </PageLayout>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </MotionBox>
    </AnimatePresence>
  )
}

export default Navigation
