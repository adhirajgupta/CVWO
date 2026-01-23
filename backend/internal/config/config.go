package config

import (
	"fmt"
	"net/url"
	"os"
	"strconv"
	"strings"
)

type Config struct {
	Port              int
	DatabaseURL       string
	UseDatabaseURL    bool
	DBHost            string
	DBPort            string
	DBName            string
	DBUser            string
	DBSSLMode         string
	AllowedOriginsRaw string
}

func Load() (Config, error) {
	port := parsePort()

	dbURL := strings.TrimSpace(os.Getenv("DATABASE_URL"))
	useDatabaseURL := dbURL != ""

	dbHost := strings.TrimSpace(os.Getenv("DB_HOST"))
	dbPort := getenvDefault("DB_PORT", "5432")
	dbName := strings.TrimSpace(os.Getenv("DB_NAME"))
	dbUser := strings.TrimSpace(os.Getenv("DB_USER"))
	dbPassword := strings.TrimSpace(os.Getenv("DB_PASSWORD"))
	dbSSLMode := getenvDefault("DB_SSLMODE", "disable")

	var finalURL string
	if useDatabaseURL {
		finalURL = dbURL
	} else {
		if dbHost == "" || dbName == "" || dbUser == "" || dbPassword == "" {
			return Config{}, fmt.Errorf("DATABASE_URL is not set; DB_HOST, DB_NAME, DB_USER, and DB_PASSWORD are required")
		}
		escapedUser := url.QueryEscape(dbUser)
		escapedPass := url.QueryEscape(dbPassword)
		escapedHost := dbHost
		escapedName := url.QueryEscape(dbName)
		finalURL = fmt.Sprintf("postgres://%s:%s@%s:%s/%s?sslmode=%s", escapedUser, escapedPass, escapedHost, dbPort, escapedName, dbSSLMode)
	}

	allowedOrigins := strings.TrimSpace(os.Getenv("CORS_ALLOWED_ORIGINS"))
	if allowedOrigins == "" {
		allowedOrigins = "http://localhost:5173,http://localhost:3000"
	}

	return Config{
		Port:              port,
		DatabaseURL:       finalURL,
		UseDatabaseURL:    useDatabaseURL,
		DBHost:            dbHost,
		DBPort:            dbPort,
		DBName:            dbName,
		DBUser:            dbUser,
		DBSSLMode:         dbSSLMode,
		AllowedOriginsRaw: allowedOrigins,
	}, nil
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
