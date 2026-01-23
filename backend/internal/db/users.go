package db

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
)

func (s *Store) CreateUser(ctx context.Context, username, passwordHash string) (User, error) {
	var u User
	ctx, cancel := context.WithTimeout(ctx, writeTimeout)
	defer cancel()

	err := s.pool.QueryRow(ctx, `
		INSERT INTO users (username, passwordHash)
		VALUES ($1, $2)
		RETURNING userId, username, passwordHash, createdAt
	`, username, passwordHash).Scan(&u.ID, &u.Username, &u.PasswordHash, &u.CreatedAt)
	if err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && pgErr.Code == "23505" {
			return User{}, ErrUsernameTaken
		}
		return User{}, fmt.Errorf("insert user: %w", err)
	}

	return u, nil
}

func (s *Store) GetUserByUsername(ctx context.Context, username string) (User, error) {
	var u User
	ctx, cancel := context.WithTimeout(ctx, readTimeout)
	defer cancel()

	err := s.pool.QueryRow(ctx, `
		SELECT userId, username, passwordHash, createdAt
		FROM users
		WHERE username = $1
	`, username).Scan(&u.ID, &u.Username, &u.PasswordHash, &u.CreatedAt)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return User{}, ErrUserNotFound
		}
		return User{}, fmt.Errorf("query user: %w", err)
	}

	return u, nil
}
