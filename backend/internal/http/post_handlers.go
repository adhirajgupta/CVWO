package httpapi

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	"cvwo-backend/internal/db"
)

func (h *Handler) handlePostRoutes(w http.ResponseWriter, r *http.Request) {
	rest := strings.TrimPrefix(r.URL.Path, "/posts/")
	if rest == "" {
		methodNotAllowed(w)
		return
	}
	parts := strings.Split(strings.Trim(rest, "/"), "/")
	postID := parts[0]

	if len(parts) == 1 {
		h.handlePostDetail(w, r, postID)
		return
	}

	switch parts[1] {
	case "comments":
		h.handleComments(w, r, postID)
	default:
		http.NotFound(w, r)
	}
}

func (h *Handler) handlePosts(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		userID := strings.TrimSpace(r.URL.Query().Get("userId"))
		state := strings.TrimSpace(r.URL.Query().Get("state"))
		if userID == "" {
			writeError(w, http.StatusBadRequest, "userId is required")
			return
		}
		posts, err := h.store.ListPostsByUser(r.Context(), userID, state)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "could not fetch posts")
			return
		}
		writeJSON(w, http.StatusOK, posts)
	default:
		methodNotAllowed(w)
	}
}

func (h *Handler) handlePostDetail(w http.ResponseWriter, r *http.Request, postID string) {
	switch r.Method {
	case http.MethodGet:
		post, err := h.store.GetPost(r.Context(), postID)
		if err != nil {
			if errors.Is(err, db.ErrPostNotFound) {
				writeError(w, http.StatusNotFound, "post not found")
				return
			}
			writeError(w, http.StatusInternalServerError, "could not fetch post")
			return
		}
		writeJSON(w, http.StatusOK, post)
	case http.MethodPut:
		var req struct {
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
		req.Heading = strings.TrimSpace(req.Heading)
		req.Content = strings.TrimSpace(req.Content)
		if req.Heading == "" || req.Content == "" {
			writeError(w, http.StatusBadRequest, "heading and content are required")
			return
		}
		post, err := h.store.UpdatePost(r.Context(), postID, req.Heading, req.Content, req.Publish)
		if err != nil {
			if errors.Is(err, db.ErrPostNotFound) {
				writeError(w, http.StatusNotFound, "post not found")
				return
			}
			writeError(w, http.StatusInternalServerError, "could not update post")
			return
		}
		writeJSON(w, http.StatusOK, post)
	default:
		methodNotAllowed(w)
	}
}
