package db

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"
)

func (s *Store) CreateTopic(ctx context.Context, name, description, userID string) (Topic, error) {
	var t Topic
	ctx, cancel := context.WithTimeout(ctx, writeTimeout)
	defer cancel()

	err := s.pool.QueryRow(ctx, `
		INSERT INTO topics (topicName, topicDescription, userId)
		VALUES ($1, $2, $3)
		RETURNING topicId, topicName, topicDescription, createdAt, userId,
			(SELECT username FROM users WHERE userId = $3) AS authorName
	`, name, description, userID).Scan(&t.ID, &t.Name, &t.Description, &t.CreatedAt, &t.UserID, &t.AuthorName)
	if err != nil {
		return Topic{}, fmt.Errorf("insert topic: %w", err)
	}
	return t, nil
}

func (s *Store) ListTopics(ctx context.Context, limit, offset int) ([]Topic, error) {
	if limit <= 0 {
		limit = 50
	}
	if offset < 0 {
		offset = 0
	}

	ctx, cancel := context.WithTimeout(ctx, readTimeout)
	defer cancel()

	rows, err := s.pool.Query(ctx, `
		SELECT t.topicId,
			t.topicName,
			t.topicDescription,
			t.createdAt,
			t.userId,
			u.username,
			COALESCE(pc.postsCount, 0) AS postsCount
		FROM topics t
		JOIN users u ON u.userId = t.userId
		LEFT JOIN LATERAL (
			SELECT COUNT(*)::int AS postsCount
			FROM posts p
			WHERE p.topicId = t.topicId AND p.state = 'PUBLISHED'
		) pc ON TRUE
		ORDER BY t.createdAt DESC
		LIMIT $1 OFFSET $2
	`, limit, offset)
	if err != nil {
		return nil, fmt.Errorf("list topics: %w", err)
	}
	defer rows.Close()

	var topics []Topic
	for rows.Next() {
		var t Topic
		if err := rows.Scan(&t.ID, &t.Name, &t.Description, &t.CreatedAt, &t.UserID, &t.AuthorName, &t.PostsCount); err != nil {
			return nil, fmt.Errorf("scan topic: %w", err)
		}
		topics = append(topics, t)
	}

	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterate topics: %w", err)
	}

	return topics, nil
}

func (s *Store) GetTopic(ctx context.Context, topicID string) (Topic, error) {
	var t Topic
	ctxTopic, cancelTopic := context.WithTimeout(ctx, readTimeout)
	defer cancelTopic()

	err := s.pool.QueryRow(ctxTopic, `
		SELECT t.topicId, t.topicName, t.topicDescription, t.createdAt, t.userId, u.username
		FROM topics t
		JOIN users u ON u.userId = t.userId
		WHERE t.topicId = $1
	`, topicID).Scan(&t.ID, &t.Name, &t.Description, &t.CreatedAt, &t.UserID, &t.AuthorName)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return Topic{}, ErrTopicNotFound
		}
		return Topic{}, fmt.Errorf("get topic: %w", err)
	}

	ctxCount, cancelCount := context.WithTimeout(ctx, readTimeout)
	defer cancelCount()

	if err := s.pool.QueryRow(ctxCount, `
		SELECT COUNT(*)::int FROM posts WHERE topicId = $1 AND state = 'PUBLISHED'
	`, topicID).Scan(&t.PostsCount); err != nil {
		return Topic{}, fmt.Errorf("count topic posts: %w", err)
	}

	return t, nil
}
