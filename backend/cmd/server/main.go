package main

import (
	"context"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"cvwo-backend/internal/config"
	"cvwo-backend/internal/server"
	"cvwo-backend/internal/storage"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("config error: %v", err)
	}


	initCtx, initCancel := context.WithTimeout(context.Background(), 5*time.Second)
	store, err := storage.Open(initCtx, cfg.DatabaseURL)
	initCancel()
	if err != nil {
		log.Fatalf("failed to initialize storage: %v", err)
	}
	log.Printf("listening on port %d", cfg.Port)
	if cfg.UseDatabaseURL {
		log.Println("database: using DATABASE_URL env var (password redacted)")
	} else {
		log.Printf("database: host=%s port=%s name=%s user=%s sslmode=%s", cfg.DBHost, cfg.DBPort, cfg.DBName, cfg.DBUser, cfg.DBSSLMode)
	}
	defer func() {
		if cerr := store.Close(); cerr != nil {
			log.Printf("failed to close storage: %v", cerr)
		}
	}()

	log.Printf("listening on %s", cfg.HTTPAddr())

	srv := server.New(cfg, store)

	errCh := make(chan error, 1)
	go func() {
		errCh <- srv.Start()
	}()

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, os.Interrupt, syscall.SIGTERM)

	select {
	case err := <-errCh:
		log.Fatalf("server failed: %v", err)
	case sig := <-stop:
		log.Printf("received %s, shutting down", sig)
	}

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := srv.Shutdown(ctx); err != nil {
		log.Printf("graceful shutdown failed: %v", err)
	}
	log.Println("server stopped")
}
