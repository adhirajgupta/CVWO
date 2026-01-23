package httpapi

import (
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"strings"
	"time"

	"cvwo-backend/internal/db"
)

func (h *Handler) handleTopics(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		limit := parseIntDefault(r.URL.Query().Get("limit"), 50)
		offset := parseIntDefault(r.URL.Query().Get("offset"), 0)
		topics, err := h.store.ListTopics(r.Context(), limit, offset)
		if err != nil {
			log.Printf("list topics: %v", err)
			writeError(w, http.StatusInternalServerError, "could not fetch topics")
			return
		}
		writeJSON(w, http.StatusOK, topics)
	case http.MethodPost:
		var req struct {
			Name        string `json:"name"`
			Description string `json:"description"`
			UserID      string `json:"userId"`
		}
		defer r.Body.Close()
		decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20))
		if err := decoder.Decode(&req); err != nil {
			writeError(w, http.StatusBadRequest, "invalid JSON payload")
			return
		}
		req.Name = strings.TrimSpace(req.Name)
		req.Description = strings.TrimSpace(req.Description)
		req.UserID = strings.TrimSpace(req.UserID)
		if req.Name == "" || req.UserID == "" {
			writeError(w, http.StatusBadRequest, "name and userId are required")
			return
		}
		topic, err := h.store.CreateTopic(r.Context(), req.Name, req.Description, req.UserID)
		if err != nil {
			log.Printf("create topic: %v", err)
			writeError(w, http.StatusInternalServerError, "could not create topic")
			return
		}
		writeJSON(w, http.StatusCreated, topic)
	default:
		methodNotAllowed(w)
	}
}

func (h *Handler) handleTopicRoutes(w http.ResponseWriter, r *http.Request) {
	rest := strings.TrimPrefix(r.URL.Path, "/topics/")
	if rest == "" {
		if r.Method == http.MethodPost {
			h.handleTopics(w, r)
			return
		}
		methodNotAllowed(w)
		return
	}

	parts := strings.Split(strings.Trim(rest, "/"), "/")
	topicID := parts[0]

	if len(parts) == 1 {
		h.handleTopicDetail(w, r, topicID)
		return
	}

	switch parts[1] {
	case "posts":
		if len(parts) == 2 {
			h.handleTopicPosts(w, r, topicID)
			return
		}
		if len(parts) == 3 {
			h.handlePostDetail(w, r, parts[2])
			return
		}
		http.NotFound(w, r)
	default:
		http.NotFound(w, r)
	}
}

func (h *Handler) handleTopicDetail(w http.ResponseWriter, r *http.Request, topicID string) {
	if r.Method != http.MethodGet {
		methodNotAllowed(w)
		return
	}

	topic, err := h.store.GetTopic(r.Context(), topicID)
	if err != nil {
		if errors.Is(err, db.ErrTopicNotFound) {
			writeError(w, http.StatusNotFound, "topic not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "could not fetch topic")
		return
	}

	writeJSON(w, http.StatusOK, topic)
}

func (h *Handler) handleTopicPosts(w http.ResponseWriter, r *http.Request, topicID string) {
	switch r.Method {
	case http.MethodGet:
		limit := parseIntDefault(r.URL.Query().Get("limit"), 50)
		offset := parseIntDefault(r.URL.Query().Get("offset"), 0)

		cursorCreatedAtRaw := strings.TrimSpace(r.URL.Query().Get("cursorCreatedAt"))
		cursorPostIDRaw := strings.TrimSpace(r.URL.Query().Get("cursorPostId"))
		var cursorCreatedAt *time.Time
		var cursorPostID *string

		if cursorCreatedAtRaw != "" || cursorPostIDRaw != "" {
			if cursorCreatedAtRaw == "" || cursorPostIDRaw == "" {
				writeError(w, http.StatusBadRequest, "cursorCreatedAt and cursorPostId must be provided together")
				return
			}
			parsed, err := time.Parse(time.RFC3339Nano, cursorCreatedAtRaw)
			if err != nil {
				writeError(w, http.StatusBadRequest, "invalid cursorCreatedAt format, use RFC3339")
				return
			}
			cursorCreatedAt = &parsed
			cursorPostIDRaw = strings.TrimSpace(cursorPostIDRaw)
			cursorPostID = &cursorPostIDRaw
			offset = 0
		}

		posts, err := h.store.ListPostsByTopic(r.Context(), topicID, limit, offset, cursorCreatedAt, cursorPostID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "could not fetch posts")
			return
		}

		writeJSON(w, http.StatusOK, posts)
	case http.MethodPost:
		var req struct {
			UserID  string `json:"userId"`
			Heading string `json:"heading"`
			Content string `json:"content"`
			Publish bool   `json:"publish"`
		}
		defer r.Body.Close()
		decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, 2<<20))
		if err := decoder.Decode(&req); err != nil {
			writeError(w, http.StatusBadRequest, "invalid JSON payload")
			return
		}
		req.UserID = strings.TrimSpace(req.UserID)
		req.Heading = strings.TrimSpace(req.Heading)
		req.Content = strings.TrimSpace(req.Content)
		if req.UserID == "" || req.Heading == "" || req.Content == "" {
			writeError(w, http.StatusBadRequest, "userId, heading, and content are required")
			return
		}

		log.Printf("create post request: topicID=%s userID=%s publish=%t heading_len=%d content_len=%d", topicID, req.UserID, req.Publish, len(req.Heading), len(req.Content))
		post, err := h.store.CreatePost(r.Context(), topicID, req.UserID, req.Heading, req.Content, req.Publish)
		if err != nil {
			log.Printf("create post failed: %v", err)
			writeError(w, http.StatusInternalServerError, "could not create post")
			return
		}
		log.Printf("created post id=%s topic=%s user=%s state=%s", post.ID, post.TopicID, post.AuthorID, post.State)
		writeJSON(w, http.StatusCreated, post)
	default:
		methodNotAllowed(w)
	}
}
