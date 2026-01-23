package httpapi

import (
	"net/http"

	"cvwo-backend/internal/db"
)

type Handler struct {
	store          *db.Store
	allowedOrigins map[string]struct{}
	allowAllOrigin bool
}

func NewHandler(store *db.Store, allowedOriginsRaw string) *Handler {
	origins := parseOrigins(allowedOriginsRaw)
	return &Handler{
		store:          store,
		allowedOrigins: origins.allowed,
		allowAllOrigin: origins.allowAll,
	}
}

func (h *Handler) Router() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("/health", h.handleHealth)
	mux.HandleFunc("/signup", h.handleSignup)
	mux.HandleFunc("/login", h.handleLogin)
	mux.HandleFunc("/posts", h.handlePosts)
	mux.HandleFunc("/comments", h.handleCommentsByUser)
	mux.HandleFunc("/topics", h.handleTopics)
	mux.HandleFunc("/topics/", h.handleTopicRoutes)
	mux.HandleFunc("/posts/", h.handlePostRoutes)

	return h.withCORS(mux)
}
