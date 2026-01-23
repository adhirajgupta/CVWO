package server

import (
	"context"
	"log"
	"net/http"
	"time"

	"cvwo-backend/internal/config"
	"cvwo-backend/internal/server/transport/http/handlers"
	"cvwo-backend/internal/storage"
)

type Server struct {
	httpServer *http.Server
	store      *storage.Store
}

func New(cfg config.Config, store *storage.Store) *Server {
	mux := http.NewServeMux()
	mux.HandleFunc("/", handlers.Root)
	mux.HandleFunc("/healthz", handlers.Health)

	httpServer := &http.Server{
		Addr:         cfg.HTTPAddr(),
		Handler:      mux,
		ReadTimeout:  5 * time.Second,
		WriteTimeout: 10 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	return &Server{
		httpServer: httpServer,
		store:      store,
	}
}

func (s *Server) Start() error {
	log.Printf("listening on %s", s.httpServer.Addr)
	return s.httpServer.ListenAndServe()
}

func (s *Server) Shutdown(ctx context.Context) error {
	return s.httpServer.Shutdown(ctx)
}
