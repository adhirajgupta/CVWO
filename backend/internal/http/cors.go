package httpapi

import (
	"net/http"
	"strings"
)

type originsConfig struct {
	allowed  map[string]struct{}
	allowAll bool
}

func (h *Handler) withCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Get("Origin")

		if h.allowAllOrigin {
			w.Header().Set("Access-Control-Allow-Origin", "*")
			w.Header().Set("Vary", "Origin")
		} else if origin != "" {
			if _, ok := h.allowedOrigins[origin]; ok {
				w.Header().Set("Access-Control-Allow-Origin", origin)
				w.Header().Set("Vary", "Origin")
			}
			if r.Method == http.MethodOptions {
				if _, ok := h.allowedOrigins[origin]; !ok {
					w.WriteHeader(http.StatusForbidden)
					return
				}
			}
		}

		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		next.ServeHTTP(w, r)
	})
}

func parseOrigins(raw string) originsConfig {
	raw = strings.TrimSpace(raw)
	if raw == "" {
		return originsConfig{allowed: map[string]struct{}{
			"http://localhost:5173": {},
			"http://localhost:3000": {},
		}}
	}
	if raw == "*" {
		return originsConfig{allowAll: true}
	}

	out := make(map[string]struct{})
	for _, part := range strings.Split(raw, ",") {
		p := strings.TrimSpace(part)
		if p == "" {
			continue
		}
		out[p] = struct{}{}
	}
	if len(out) == 0 {
		out["http://localhost:5173"] = struct{}{}
		out["http://localhost:3000"] = struct{}{}
	}
	return originsConfig{allowed: out}
}
