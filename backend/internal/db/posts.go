package db

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
)

const excerptLimit = 180

var excerptSelect = fmt.Sprintf("CASE WHEN LENGTH(p.postContent) > %d THEN LEFT(p.postContent, %d) || '...' ELSE p.postContent END", excerptLimit, excerptLimit)

func (s *Store) ListPostsByTopic(ctx context.Context, topicID string, limit, offset int, cursorCreatedAt *time.Time, cursorPostID *string) ([]PostSummary, error) {
	if limit <= 0 {
		limit = 50
	}
	if limit > 200 {
		limit = 200
	}
	if offset < 0 {
		offset = 0
	}

	cursorMode := cursorCreatedAt != nil && cursorPostID != nil
	if cursorMode {
		offset = 0
	}

	ctx, cancel := context.WithTimeout(ctx, readTimeout)
	defer cancel()

	query := fmt.Sprintf(`
		SELECT p.postId, p.topicId, p.postHeading,
			%s AS excerpt,
			p.likeCount, p.commentCount, p.createdAt, u.userId, u.username, p.state
		FROM posts p
		JOIN users u ON u.userId = p.userId
		WHERE p.topicId = $1 AND p.state = 'PUBLISHED'
	`, excerptSelect)

	args := []any{topicID}
	if cursorMode {
		query += " AND (p.createdAt, p.postId) < ($2, $3)"
		args = append(args, *cursorCreatedAt, *cursorPostID)
		query += " ORDER BY p.createdAt DESC, p.postId DESC LIMIT $4"
		args = append(args, limit)
	} else {
		query += " ORDER BY p.createdAt DESC, p.postId DESC LIMIT $2 OFFSET $3"
		args = append(args, limit, offset)
	}

	rows, err := s.pool.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("list posts: %w", err)
	}
	defer rows.Close()

	var posts []PostSummary
	for rows.Next() {
		var p PostSummary
		if err := rows.Scan(
			&p.ID,
			&p.TopicID,
			&p.Heading,
			&p.Excerpt,
			&p.LikeCount,
			&p.CommentCount,
			&p.CreatedAt,
			&p.AuthorID,
			&p.AuthorName,
			&p.State,
		); err != nil {
			return nil, fmt.Errorf("scan post: %w", err)
		}
		posts = append(posts, p)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterate posts: %w", err)
	}
	return posts, nil
}

func (s *Store) GetPost(ctx context.Context, postID string) (PostDetail, error) {
	var p PostDetail
	ctx, cancel := context.WithTimeout(ctx, readTimeout)
	defer cancel()

	err := s.pool.QueryRow(ctx, `
		SELECT p.postId, p.topicId, p.postHeading, p.postContent, p.likeCount, p.commentCount,
			p.createdAt, u.userId, u.username, p.state
		FROM posts p
		JOIN users u ON u.userId = p.userId
		WHERE p.postId = $1
	`, postID).Scan(
		&p.ID,
		&p.TopicID,
		&p.Heading,
		&p.Content,
		&p.LikeCount,
		&p.CommentCount,
		&p.CreatedAt,
		&p.AuthorID,
		&p.AuthorName,
		&p.State,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return PostDetail{}, ErrPostNotFound
		}
		return PostDetail{}, fmt.Errorf("get post: %w", err)
	}
	return p, nil
}

func (s *Store) GetPostPublic(ctx context.Context, postID string) (PostDetail, error) {
	var p PostDetail
	ctx, cancel := context.WithTimeout(ctx, readTimeout)
	defer cancel()

	err := s.pool.QueryRow(ctx, `
		SELECT p.postId, p.topicId, p.postHeading, p.postContent, p.likeCount, p.commentCount,
			p.createdAt, u.userId, u.username, p.state
		FROM posts p
		JOIN users u ON u.userId = p.userId
		WHERE p.postId = $1 AND p.state = 'PUBLISHED'
	`, postID).Scan(
		&p.ID,
		&p.TopicID,
		&p.Heading,
		&p.Content,
		&p.LikeCount,
		&p.CommentCount,
		&p.CreatedAt,
		&p.AuthorID,
		&p.AuthorName,
		&p.State,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return PostDetail{}, ErrPostNotFound
		}
		return PostDetail{}, fmt.Errorf("get post: %w", err)
	}
	return p, nil
}

func (s *Store) GetPostForAuthor(ctx context.Context, postID, userID string) (PostDetail, error) {
	var p PostDetail
	ctx, cancel := context.WithTimeout(ctx, readTimeout)
	defer cancel()

	err := s.pool.QueryRow(ctx, `
		SELECT p.postId, p.topicId, p.postHeading, p.postContent, p.likeCount, p.commentCount,
			p.createdAt, u.userId, u.username, p.state
		FROM posts p
		JOIN users u ON u.userId = p.userId
		WHERE p.postId = $1 AND (p.state = 'PUBLISHED' OR (p.state = 'DRAFT' AND p.userId = $2))
	`, postID, userID).Scan(
		&p.ID,
		&p.TopicID,
		&p.Heading,
		&p.Content,
		&p.LikeCount,
		&p.CommentCount,
		&p.CreatedAt,
		&p.AuthorID,
		&p.AuthorName,
		&p.State,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return PostDetail{}, ErrPostNotFound
		}
		return PostDetail{}, fmt.Errorf("get post: %w", err)
	}
	return p, nil
}

func (s *Store) CreatePost(ctx context.Context, topicID, userID, heading, content string, publish bool) (PostDetail, error) {
	state := "DRAFT"
	if publish {
		state = "PUBLISHED"
	}
	var p PostDetail
	ctx, cancel := context.WithTimeout(ctx, writeTimeout)
	defer cancel()

	err := s.pool.QueryRow(ctx, `
		WITH ins AS (
			INSERT INTO posts (topicId, userId, postHeading, postContent, state, publishedAt)
			VALUES ($1, $2, $3, $4, $5::post_state, CASE WHEN $5::post_state = 'PUBLISHED' THEN now() ELSE NULL END)
			RETURNING postId, topicId, postHeading, postContent, likeCount, commentCount, createdAt, state, userId
		)
		SELECT i.postId, i.topicId, i.postHeading, i.postContent, i.likeCount, i.commentCount,
			i.createdAt, i.state, u.userId, u.username
		FROM ins i
		JOIN users u ON u.userId = i.userId
	`, topicID, userID, heading, content, state).Scan(
		&p.ID,
		&p.TopicID,
		&p.Heading,
		&p.Content,
		&p.LikeCount,
		&p.CommentCount,
		&p.CreatedAt,
		&p.State,
		&p.AuthorID,
		&p.AuthorName,
	)
	if err != nil {
		return PostDetail{}, fmt.Errorf("insert post: %w", err)
	}

	return p, nil
}

func (s *Store) UpdatePost(ctx context.Context, postID, heading, content string, publish bool) (PostDetail, error) {
	state := "DRAFT"
	if publish {
		state = "PUBLISHED"
	}

	var p PostDetail
	ctx, cancel := context.WithTimeout(ctx, writeTimeout)
	defer cancel()

	err := s.pool.QueryRow(ctx, `
		WITH upd AS (
			UPDATE posts
			SET postHeading = $2,
				postContent = $3,
				state = $4::post_state,
				publishedAt = CASE WHEN state <> 'PUBLISHED' AND $4::post_state = 'PUBLISHED' THEN now() ELSE publishedAt END
			WHERE postId = $1
			RETURNING postId, topicId, postHeading, postContent, likeCount, commentCount, createdAt, state, userId
		)
		SELECT u.postId, u.topicId, u.postHeading, u.postContent, u.likeCount, u.commentCount,
			u.createdAt, u.state, usr.userId, usr.username
		FROM upd u
		JOIN users usr ON usr.userId = u.userId
	`, postID, heading, content, state).Scan(
		&p.ID,
		&p.TopicID,
		&p.Heading,
		&p.Content,
		&p.LikeCount,
		&p.CommentCount,
		&p.CreatedAt,
		&p.State,
		&p.AuthorID,
		&p.AuthorName,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return PostDetail{}, ErrPostNotFound
		}
		return PostDetail{}, fmt.Errorf("update post: %w", err)
	}
	return p, nil
}


func (s *Store) ListPostsByUser(ctx context.Context, userID string, stateFilter string) ([]PostSummary, error) {
	var rows pgx.Rows
	var err error

	ctx, cancel := context.WithTimeout(ctx, readTimeout)
	defer cancel()

	switch strings.ToUpper(strings.TrimSpace(stateFilter)) {
	case "ALL":
		rows, err = s.pool.Query(ctx, fmt.Sprintf(`
			SELECT p.postId, p.topicId, p.postHeading,
				%s AS excerpt,
				p.likeCount, p.commentCount,
				p.createdAt, u.userId, u.username, p.state
			FROM posts p
			JOIN users u ON u.userId = p.userId
			WHERE p.userId = $1
			ORDER BY p.createdAt DESC, p.postId DESC
		`, excerptSelect), userID)
	case "DRAFT":
		rows, err = s.pool.Query(ctx, fmt.Sprintf(`
			SELECT p.postId, p.topicId, p.postHeading,
				%s AS excerpt,
				p.likeCount, p.commentCount,
				p.createdAt, u.userId, u.username, p.state
			FROM posts p
			JOIN users u ON u.userId = p.userId
			WHERE p.userId = $1 AND p.state = 'DRAFT'
			ORDER BY p.createdAt DESC, p.postId DESC
		`, excerptSelect), userID)
	default: 
		rows, err = s.pool.Query(ctx, fmt.Sprintf(`
			SELECT p.postId, p.topicId, p.postHeading,
				%s AS excerpt,
				p.likeCount, p.commentCount,
				p.createdAt, u.userId, u.username, p.state
			FROM posts p
			JOIN users u ON u.userId = p.userId
			WHERE p.userId = $1 AND p.state = 'PUBLISHED'
			ORDER BY p.createdAt DESC, p.postId DESC
		`, excerptSelect), userID)
	}
	if err != nil {
		return nil, fmt.Errorf("list user posts: %w", err)
	}
	defer rows.Close()

	var posts []PostSummary
	for rows.Next() {
		var p PostSummary
		if err := rows.Scan(
			&p.ID,
			&p.TopicID,
			&p.Heading,
			&p.Excerpt,
			&p.LikeCount,
			&p.CommentCount,
			&p.CreatedAt,
			&p.AuthorID,
			&p.AuthorName,
			&p.State,
		); err != nil {
			return nil, fmt.Errorf("scan post: %w", err)
		}
		posts = append(posts, p)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterate posts: %w", err)
	}
	return posts, nil
}
