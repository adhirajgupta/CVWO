package db

import (
	"context"
	"fmt"
)

func (s *Store) ListComments(ctx context.Context, postID string, limit, offset int) ([]Comment, error) {
	if limit <= 0 {
		limit = 50
	}
	if limit > 200 {
		limit = 200
	}
	if offset < 0 {
		offset = 0
	}

	ctx, cancel := context.WithTimeout(ctx, readTimeout)
	defer cancel()

	rows, err := s.pool.Query(ctx, `
		SELECT c.commentId, c.postId, c.userId, u.username, c.content, c.createdAt, c.parentCommentId
		FROM comments c
		JOIN users u ON u.userId = c.userId
		WHERE c.postId = $1
		ORDER BY c.createdAt ASC, c.commentId ASC
		LIMIT $2 OFFSET $3
	`, postID, limit, offset)
	if err != nil {
		return nil, fmt.Errorf("list comments: %w", err)
	}
	defer rows.Close()

	var comments []Comment
	for rows.Next() {
		var c Comment
		if err := rows.Scan(&c.ID, &c.PostID, &c.UserID, &c.Author, &c.Content, &c.CreatedAt, &c.ParentID); err != nil {
			return nil, fmt.Errorf("scan comment: %w", err)
		}
		comments = append(comments, c)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterate comments: %w", err)
	}
	return comments, nil
}

func (s *Store) ListCommentsByUser(ctx context.Context, userID string) ([]UserComment, error) {
	ctx, cancel := context.WithTimeout(ctx, readTimeout)
	defer cancel()

	rows, err := s.pool.Query(ctx, `
		SELECT c.commentId, c.postId, c.userId, u.username, c.content, c.createdAt, c.parentCommentId, p.postHeading
		FROM comments c
		JOIN users u ON u.userId = c.userId
		JOIN posts p ON p.postId = c.postId
		WHERE c.userId = $1
		ORDER BY c.createdAt DESC
	`, userID)
	if err != nil {
		return nil, fmt.Errorf("list comments by user: %w", err)
	}
	defer rows.Close()

	var comments []UserComment
	for rows.Next() {
		var c UserComment
		if err := rows.Scan(&c.ID, &c.PostID, &c.UserID, &c.Author, &c.Content, &c.CreatedAt, &c.ParentID, &c.PostHeading); err != nil {
			return nil, fmt.Errorf("scan user comment: %w", err)
		}
		comments = append(comments, c)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterate user comments: %w", err)
	}
	return comments, nil
}

func (s *Store) CreateComment(ctx context.Context, postID, userID, content string, parentID *string) (Comment, error) {
	ctx, cancel := context.WithTimeout(ctx, writeTimeout)
	defer cancel()

	tx, err := s.pool.Begin(ctx)
	if err != nil {
		return Comment{}, fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback(context.Background())

	var c Comment
	err = tx.QueryRow(ctx, `
		INSERT INTO comments (postId, userId, content, parentCommentId)
		VALUES ($1, $2, $3, $4)
		RETURNING commentId, postId, userId,
			(SELECT username FROM users WHERE userId = $2) AS author,
			content, createdAt, parentCommentId
	`, postID, userID, content, parentID).Scan(
		&c.ID,
		&c.PostID,
		&c.UserID,
		&c.Author,
		&c.Content,
		&c.CreatedAt,
		&c.ParentID,
	)
	if err != nil {
		return Comment{}, fmt.Errorf("insert comment: %w", err)
	}

	if _, err := tx.Exec(ctx, `
		UPDATE posts
		SET commentCount = commentCount + 1
		WHERE postId = $1
	`, postID); err != nil {
		return Comment{}, fmt.Errorf("increment post comment count: %w", err)
	}

	if err := tx.Commit(ctx); err != nil {
		return Comment{}, fmt.Errorf("commit comment transaction: %w", err)
	}

	return c, nil
}
