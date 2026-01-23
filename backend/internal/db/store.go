package db

import (
	"context"
	"errors"
	"fmt"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

const (
	readTimeout     = 2 * time.Second
	writeTimeout    = 3 * time.Second
	defaultMaxConns = 20
	defaultMinConns = 4
)

var (
	ErrUsernameTaken = errors.New("username already exists")
	ErrUserNotFound  = errors.New("user not found")
	ErrTopicNotFound = errors.New("topic not found")
	ErrPostNotFound  = errors.New("post not found")
)

type Store struct {
	pool *pgxpool.Pool
}

func Connect(ctx context.Context, connString string) (*Store, error) {
	if connString == "" {
		return nil, errors.New("database connection string is required")
	}

	cfg, err := pgxpool.ParseConfig(connString)
	if err != nil {
		return nil, fmt.Errorf("parse database config: %w", err)
	}

	cfg.MaxConns = parseInt32Env("DB_MAX_CONNS", defaultMaxConns)
	cfg.MinConns = parseInt32Env("DB_MIN_CONNS", defaultMinConns)
	if cfg.MinConns > cfg.MaxConns {
		cfg.MinConns = cfg.MaxConns
	}
	cfg.MaxConnIdleTime = parseDurationEnv("DB_MAX_CONN_IDLE_TIME", 5*time.Minute)
	cfg.MaxConnLifetime = parseDurationEnv("DB_MAX_CONN_LIFETIME", 60*time.Minute)
	cfg.HealthCheckPeriod = parseDurationEnv("DB_HEALTH_CHECK_PERIOD", 30*time.Second)
	cfg.ConnConfig.ConnectTimeout = parseDurationEnv("DB_CONNECT_TIMEOUT", 3*time.Second)

	pool, err := pgxpool.NewWithConfig(ctx, cfg)
	if err != nil {
		return nil, fmt.Errorf("connect to database: %w", err)
	}

	pingCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()

	if err := pool.Ping(pingCtx); err != nil {
		pool.Close()
		return nil, fmt.Errorf("ping database: %w", err)
	}

	return &Store{pool: pool}, nil
}

func (s *Store) Close() {
	if s == nil || s.pool == nil {
		return
	}
	s.pool.Close()
}

func (s *Store) HealthCheck(ctx context.Context) error {
	ctx, cancel := context.WithTimeout(ctx, readTimeout)
	defer cancel()

	var one int
	if err := s.pool.QueryRow(ctx, `SELECT 1`).Scan(&one); err != nil {
		return fmt.Errorf("db health: %w", err)
	}
	return nil
}

func parseInt32Env(key string, def int32) int32 {
	raw := strings.TrimSpace(os.Getenv(key))
	if raw == "" {
		return def
	}
	parsed, err := strconv.Atoi(raw)
	if err != nil || parsed <= 0 {
		return def
	}
	return int32(parsed)
}

func parseDurationEnv(key string, def time.Duration) time.Duration {
	raw := strings.TrimSpace(os.Getenv(key))
	if raw == "" {
		return def
	}
	d, err := time.ParseDuration(raw)
	if err != nil || d <= 0 {
		return def
	}
	return d
}
