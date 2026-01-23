-- seed.sql (safe for your models.sql schema)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1) Ensure seed user exists
INSERT INTO users (userId, username, passwordHash, createdAt)
VALUES (gen_random_uuid(), 'seed_user', 'dummy_hash_for_testing', now())
ON CONFLICT (username) DO NOTHING;

WITH
seed_user AS (
  SELECT userId FROM users WHERE username = 'seed_user' LIMIT 1
),

-- 2) Create 10 topics owned by seed_user
ins_topics AS (
  INSERT INTO topics (topicId, topicName, topicDescription, userId, createdAt)
  SELECT
    gen_random_uuid(),
    'Topic ' || gs::text,
    'Seed description for Topic ' || gs::text,
    (SELECT userId FROM seed_user),
    now() - (gs || ' days')::interval
  FROM generate_series(1, 10) gs
  RETURNING topicId, topicName
),

-- 3) Pick Topic 1 as the "heavy" topic
heavy_topic AS (
  SELECT topicId
  FROM ins_topics
  WHERE topicName = 'Topic 1'
  LIMIT 1
),

-- 4) Insert 40 published posts with long content into Topic 1
ins_posts AS (
INSERT INTO posts (
  postId, topicId, userId,
  state, postHeading, postContent,
  createdAt, publishedAt
)
SELECT
  gen_random_uuid(),
  (SELECT topicId FROM heavy_topic),
  (SELECT userId FROM seed_user),
  'PUBLISHED'::post_state,
  'Seed Post #' || gs::text,
  (
      '## Seed Post ' || gs::text || E'\n\n' ||
      'This is long seeded content for performance testing.' || E'\n\n' ||
      (
        SELECT string_agg(
          '### Section ' || i::text || E'\n' ||
          'Lorem ipsum dolor sit amet, consectetur adipiscing elit. ' ||
          'Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. ' ||
          'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.' || E'\n\n' ||
          '- Point A: ' || md5(random()::text) || E'\n' ||
          '- Point B: ' || md5(random()::text) || E'\n' ||
          '- Point C: ' || md5(random()::text) || E'\n\n',
          ''
        )
        FROM generate_series(1, 60) i
      )
    ),
    now() - (gs || ' hours')::interval,
    now() - (gs || ' hours')::interval
FROM generate_series(1, 40) gs
RETURNING postId
),

-- 5) Add media for ONLY some posts (e.g., first 8)
numbered_posts AS (
  SELECT postId, row_number() OVER () AS rn
  FROM ins_posts
)

INSERT INTO media (mediaId, postId, url, type, createdAt)
SELECT
  gen_random_uuid(),
  postId,
  'https://img.etimg.com/thumb/msid-127279823,width-300,height-225,imgsize-84464,resizemode-75,rect-94_231_1204_903/greenland-galvanizes-europe-to-confront-new-us-reality.jpg',
  'IMAGE'::media_type,
  now()
FROM numbered_posts
WHERE rn <= 8;
