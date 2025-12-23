import { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { Box, Container, Typography } from '@mui/material'
import Header from '../components/Header'
import TopicScreen from '../screens/TopicScreen'
import TopicDetailScreen from '../screens/TopicDetailScreen'
import PostDetailScreen from '../screens/PostDetailScreen'
import DraftsScreen from '../screens/DraftsScreen'
import EditorScreen from '../screens/EditorScreen'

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

const Navigation = () => (
  <Routes>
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
      path="/editor"
      element={
        <PageLayout title="Editor">
          <EditorScreen />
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
          <Placeholder heading="My Topics" copy="Your personal topics will appear here soon." />
        </PageLayout>
      }
    />
    <Route
      path="/my-posts"
      element={
        <PageLayout title="My Posts">
          <Placeholder heading="My Posts" copy="A list of posts you have created will go here." />
        </PageLayout>
      }
    />
    <Route
      path="/my-comments"
      element={
        <PageLayout title="My Comments">
          <Placeholder heading="My Comments" copy="Track all comments you have made across the forum." />
        </PageLayout>
      }
    />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
)

export default Navigation
