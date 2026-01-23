package httpapi

import (
	"encoding/json"
	"net/http"
	"strings"

)

func (h *Handler) handleComments(w http.ResponseWriter, r *http.Request, postID string) {
	switch r.Method {
	case http.MethodGet:
		limit := parseIntDefault(r.URL.Query().Get("limit"), 50)
		offset := parseIntDefault(r.URL.Query().Get("offset"), 0)
		comments, err := h.store.ListComments(r.Context(), postID, limit, offset)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "could not fetch comments")
			return
		}
		writeJSON(w, http.StatusOK, comments)
	case http.MethodPost:
		var req struct {
			UserID   string  `json:"userId"`
			Content  string  `json:"content"`
			ParentID *string `json:"parentCommentId"`
		}
		defer r.Body.Close()
		decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20))
		if err := decoder.Decode(&req); err != nil {
			writeError(w, http.StatusBadRequest, "invalid JSON payload")
			return
		}
		if strings.TrimSpace(req.UserID) == "" || strings.TrimSpace(req.Content) == "" {
			writeError(w, http.StatusBadRequest, "userId and content are required")
			return
		}
		if req.ParentID != nil && strings.TrimSpace(*req.ParentID) == "" {
			req.ParentID = nil
		}

		comment, err := h.store.CreateComment(r.Context(), postID, req.UserID, strings.TrimSpace(req.Content), req.ParentID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "could not add comment")
			return
		}
		writeJSON(w, http.StatusCreated, comment)
	default:
		methodNotAllowed(w)
	}
}

func (h *Handler) handleCommentsByUser(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		methodNotAllowed(w)
		return
	}
	userID := strings.TrimSpace(r.URL.Query().Get("userId"))
	if userID == "" {
		writeError(w, http.StatusBadRequest, "userId is required")
		return
	}
	comments, err := h.store.ListCommentsByUser(r.Context(), userID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "could not fetch comments")
		return
	}
	writeJSON(w, http.StatusOK, comments)
}
