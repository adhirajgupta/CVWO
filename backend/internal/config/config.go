package config

import (
	"fmt"
	"os"
	"strconv"
	"strings"
)

type Config struct {
	Port           int
	DatabaseURL    string
	FrontendOrigin string
}

func Load() Config {
	port := parsePort()

	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		host := getenvDefault("DB_HOST", "localhost")
		dbPort := getenvDefault("DB_PORT", "5432")
		name := getenvDefault("DB_NAME", "cvwo-app")
		user := getenvDefault("DB_USER", "cvwo_assignment")
		password := getenvDefault("DB_PASSWORD", "cvwo")

		dbURL = fmt.Sprintf("postgres://%s:%s@%s:%s/%s", user, password, host, dbPort, name)
	}

	origin := getenvDefault("FRONTEND_ORIGIN", "http://localhost:5173")

	return Config{
		Port:           port,
		DatabaseURL:    dbURL,
		FrontendOrigin: origin,
	}
}

func (c Config) HTTPAddr() string {
	return fmt.Sprintf(":%d", c.Port)
}

func parsePort() int {
	const defaultPort = 8080

	raw := os.Getenv("PORT")
	if raw == "" {
		return defaultPort
	}

	parsed, err := strconv.Atoi(raw)
	if err != nil || parsed <= 0 {
		return defaultPort
	}

	return parsed
}

func getenvDefault(key, fallback string) string {
	val := strings.TrimSpace(os.Getenv(key))
	if val == "" {
		return fallback
	}
	return val
}
