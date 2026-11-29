package main

import (
	"bufio"
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"cloudnova-api/internal/api"
	"cloudnova-api/internal/auth"
	"cloudnova-api/internal/driver"
	"cloudnova-api/internal/store"
)

func main() {
	loadDotEnv(".env")

	port := envOr("PORT", "8080")
	driverMode := envOr("CLOUDNOVA_DRIVER", "dryrun")
	jwtSecret := envOr("JWT_SECRET", "dev-only-change-me-in-production-32chars")
	adminEmail := envOr("ADMIN_EMAIL", "admin@cloudnova.id")
	adminPass := envOr("ADMIN_PASSWORD", "AdminCloudNova2026!")
	corsOrigin := envOr("CORS_ORIGIN", "http://localhost:3000")
	hostingContainer := envOr("HOSTING_CONTAINER", "hosting-server")
	publicIP := envOr("PUBLIC_NAT_IP", "103.147.22.45")
	dataFile := envOr("DATA_FILE", "data/state.json")

	st, err := store.Open(dataFile, adminEmail, adminPass, publicIP)
	if err != nil {
		log.Fatalf("gagal membuka store %s: %v", dataFile, err)
	}

	var drv driver.Driver = driver.NewDryRun()
	if driverMode == "lxd" {
		drv = driver.NewLXD(hostingContainer)
	}

	srv := &api.Server{
		Store:      st,
		Auth:       auth.NewService(jwtSecret, strings.HasPrefix(corsOrigin, "https://")),
		Driver:     drv,
		CORSOrigin: corsOrigin,
	}

	httpServer := &http.Server{
		Addr:              ":" + port,
		Handler:           srv.Handler(),
		ReadHeaderTimeout: 10 * time.Second,
	}

	go func() {
		log.Printf("CloudNova Go API berjalan di :%s (driver=%s, cors=%s)", port, drv.Mode(), corsOrigin)
		if err := httpServer.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("server error: %v", err)
		}
	}()

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, os.Interrupt, syscall.SIGTERM)
	<-stop

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	_ = httpServer.Shutdown(ctx)
	log.Println("CloudNova Go API berhenti dengan bersih.")
}

func envOr(key, def string) string {
	if v := strings.TrimSpace(os.Getenv(key)); v != "" {
		return v
	}
	return def
}

func loadDotEnv(path string) {
	f, err := os.Open(path)
	if err != nil {
		return
	}
	defer f.Close()
	scanner := bufio.NewScanner(f)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		k, v, ok := strings.Cut(line, "=")
		if !ok {
			continue
		}
		k = strings.TrimSpace(k)
		if os.Getenv(k) == "" {
			_ = os.Setenv(k, strings.TrimSpace(v))
		}
	}
}
