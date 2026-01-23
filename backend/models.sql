-- models.sql

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Enums
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'post_state') THEN
    CREATE TYPE post_state AS ENUM ('DRAFT', 'PUBLISHED');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'media_type') THEN
    CREATE TYPE media_type AS ENUM ('IMAGE', 'VIDEO');
  END IF;
END$$;

-- USERS
CREATE TABLE IF NOT EXISTS users (
  userId        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username      TEXT NOT NULL UNIQUE,
  passwordHash  TEXT NOT NULL,
  createdAt     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- TOPICS
CREATE TABLE IF NOT EXISTS topics (
  topicId     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topicName   TEXT NOT NULL,
  topicDescription TEXT NOT NULL DEFAULT '',
  userId      UUID NOT NULL REFERENCES users(userId) ON DELETE CASCADE,
  createdAt   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Optional (only if you want unique topic names)
-- CREATE UNIQUE INDEX IF NOT EXISTS idx_topics_topicName_unique ON topics(topicName);

-- POSTS
CREATE TABLE IF NOT EXISTS posts (
  postId        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topicId       UUID NOT NULL REFERENCES topics(topicId) ON DELETE CASCADE,
  userId        UUID NOT NULL REFERENCES users(userId) ON DELETE CASCADE,

  state         post_state NOT NULL DEFAULT 'DRAFT',
  postHeading   TEXT NOT NULL,
  postContent   TEXT NOT NULL,

  likeCount     INT NOT NULL DEFAULT 0,
  commentCount  INT NOT NULL DEFAULT 0,

  createdAt     TIMESTAMPTZ NOT NULL DEFAULT now(),
  publishedAt   TIMESTAMPTZ NULL
);

-- MEDIA
CREATE TABLE IF NOT EXISTS media (
  mediaId     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  postId      UUID NOT NULL REFERENCES posts(postId) ON DELETE CASCADE,
  url         TEXT NOT NULL,
  type        media_type NOT NULL,
  createdAt   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- LIKES
CREATE TABLE IF NOT EXISTS likes (
  likeId     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  postId     UUID NOT NULL REFERENCES posts(postId) ON DELETE CASCADE,
  userId     UUID NOT NULL REFERENCES users(userId) ON DELETE CASCADE,
  createdAt  TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT likes_unique_post_user UNIQUE (postId, userId)
);

-- COMMENTS
CREATE TABLE IF NOT EXISTS comments (
  commentId         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  postId            UUID NOT NULL REFERENCES posts(postId) ON DELETE CASCADE,
  userId            UUID NOT NULL REFERENCES users(userId) ON DELETE CASCADE,

  parentCommentId   UUID NULL REFERENCES comments(commentId) ON DELETE CASCADE,
  depth             INT NOT NULL DEFAULT 0,

  content           TEXT NOT NULL,
  createdAt         TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- INDEXES (as per your design)
-- ------------------------------------------------------------

-- Post feed: filter by topic + state, order by createdAt desc (new)
CREATE INDEX IF NOT EXISTS idx_posts_topic_state_createdAt
  ON posts (topicId, state, createdAt DESC, postId DESC);

-- Post feed: filter by topic + state, order by likeCount desc (top)
CREATE INDEX IF NOT EXISTS idx_posts_topic_state_likeCount
  ON posts (topicId, state, likeCount DESC, postId DESC);

-- My posts/drafts: filter by user + state, order by createdAt desc
CREATE INDEX IF NOT EXISTS idx_posts_user_state_createdAt
  ON posts (userId, state, createdAt DESC, postId DESC);

-- All comments on a post: filter by post, order by createdAt asc
CREATE INDEX IF NOT EXISTS idx_comments_post_createdAt
  ON comments (postId, createdAt ASC, commentId);

-- Personal comments: filter by user, order by createdAt desc
CREATE INDEX IF NOT EXISTS idx_comments_user_createdAt
  ON comments (userId, createdAt DESC, commentId);

-- Loading images in posts
CREATE INDEX IF NOT EXISTS idx_media_post
  ON media (postId);

-- Helpful extra indexes (FK lookups / joins)
CREATE INDEX IF NOT EXISTS idx_posts_topicId ON posts (topicId);
CREATE INDEX IF NOT EXISTS idx_posts_userId  ON posts (userId);
CREATE INDEX IF NOT EXISTS idx_comments_parent ON comments (parentCommentId);
CREATE INDEX IF NOT EXISTS idx_comments_postId ON comments (postId);
CREATE INDEX IF NOT EXISTS idx_likes_postId ON likes (postId);
CREATE INDEX IF NOT EXISTS idx_likes_userId ON likes (userId);
