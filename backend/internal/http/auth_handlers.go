package httpapi

import (
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"strings"
	"time"

	"cvwo-backend/internal/db"
	"golang.org/x/crypto/bcrypt"
)

func (h *Handler) handleSignup(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusNoContent)
		return
	}
	if r.Method != http.MethodPost {
		methodNotAllowed(w)
		return
	}

	var req struct {
		Username string `json:"username"`
		Password string `json:"password"`
	}

	defer r.Body.Close()
	decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20))
	if err := decoder.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON payload")
		return
	}

	req.Username = strings.TrimSpace(req.Username)
	if err := validateCredentials(req.Username, req.Password); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to secure password")
		return
	}

	user, err := h.store.CreateUser(r.Context(), req.Username, string(hash))
	if err != nil {
		if errors.Is(err, db.ErrUsernameTaken) {
			writeError(w, http.StatusConflict, "username already exists")
			return
		}
		writeError(w, http.StatusInternalServerError, "could not create user")
		return
	}

	resp := struct {
		UserID    string    `json:"userId"`
		Username  string    `json:"username"`
		CreatedAt time.Time `json:"createdAt"`
	}{
		UserID:    user.ID,
		Username:  user.Username,
		CreatedAt: user.CreatedAt,
	}

	writeJSON(w, http.StatusCreated, resp)
}

func (h *Handler) handleLogin(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusNoContent)
		return
	}
	if r.Method != http.MethodPost {
		methodNotAllowed(w)
		return
	}

	var req struct {
		Username string `json:"username"`
		Password string `json:"password"`
	}

	defer r.Body.Close()
	decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20))
	if err := decoder.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON payload")
		return
	}

	req.Username = strings.TrimSpace(req.Username)
	if req.Username == "" || req.Password == "" {
		writeError(w, http.StatusBadRequest, "username and password are required")
		return
	}

	log.Printf("login attempt username=%s", req.Username)
	user, err := h.store.GetUserByUsername(r.Context(), req.Username)
	if err != nil {
		if errors.Is(err, db.ErrUserNotFound) {
			hash, herr := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
			if herr != nil {
				writeError(w, http.StatusInternalServerError, "failed to secure password")
				return
			}
			created, cerr := h.store.CreateUser(r.Context(), req.Username, string(hash))
			if cerr != nil {
				writeError(w, http.StatusInternalServerError, "could not create user")
				return
			}
			log.Printf("login: created new user username=%s id=%s", created.Username, created.ID)
			writeJSON(w, http.StatusCreated, map[string]string{
				"userId":   created.ID,
				"username": created.Username,
			})
			return
		}
		writeError(w, http.StatusInternalServerError, "could not fetch user")
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.Password)); err != nil {
		log.Printf("login: invalid credentials for username=%s", req.Username)
		writeError(w, http.StatusUnauthorized, "invalid credentials")
		return
	}

	resp := struct {
		UserID   string `json:"userId"`
		Username string `json:"username"`
	}{
		UserID:   user.ID,
		Username: user.Username,
	}

	log.Printf("login: success username=%s id=%s", user.Username, user.ID)
	writeJSON(w, http.StatusOK, resp)
}

func validateCredentials(username, password string) error {
	if username == "" || password == "" {
		return errors.New("username and password are required")
	}
	if len(username) < 3 || len(username) > 30 {
		return errors.New("username must be between 3 and 30 characters")
	}
	if len(password) < 8 {
		return errors.New("password must be at least 8 characters")
	}
	return nil
}
