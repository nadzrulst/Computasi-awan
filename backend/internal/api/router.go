package api

import (
	"encoding/json"
	"net/http"
	"strconv"

	"cloudnova-api/internal/auth"
	"cloudnova-api/internal/driver"
	"cloudnova-api/internal/store"
)

type Server struct {
	Store      *store.Store
	Auth       *auth.Service
	Driver     driver.Driver
	CORSOrigin string
}

func (s *Server) Handler() http.Handler {
	mux := http.NewServeMux()

	// Health & Auth
	mux.HandleFunc("GET /api/health", s.handleHealth)
	mux.HandleFunc("POST /api/auth/login", s.handleLogin)
	mux.HandleFunc("POST /api/auth/register", s.handleRegister)
	mux.HandleFunc("POST /api/auth/logout", s.handleLogout)
	mux.HandleFunc("GET /api/auth/me", s.Auth.RequireAuth(s.handleMe))

	// Admin — Hosting Orders (WA)
	mux.HandleFunc("GET /api/admin/hosting-orders", s.Auth.RequireAdmin(s.handleListHostingOrders))
	mux.HandleFunc("POST /api/admin/hosting-orders", s.Auth.RequireAdmin(s.handleCreateHostingOrder))
	mux.HandleFunc("POST /api/admin/hosting-orders/{id}/verify-wa", s.Auth.RequireAdmin(s.handleVerifyHostingOrderWA))
	mux.HandleFunc("POST /api/admin/hosting-orders/{id}/provision", s.Auth.RequireAdmin(s.handleProvisionHostingOrder))
	mux.HandleFunc("POST /api/admin/hosting-orders/{id}/cancel", s.Auth.RequireAdmin(s.handleCancelHostingOrder))

	// Admin — VPS Instances (LXD)
	mux.HandleFunc("GET /api/admin/vps-instances", s.Auth.RequireAdmin(s.handleListVpsInstances))
	mux.HandleFunc("POST /api/admin/vps-instances", s.Auth.RequireAdmin(s.handleCreateVpsInstance))
	mux.HandleFunc("POST /api/admin/vps-instances/{id}/power", s.Auth.RequireAdmin(s.handlePowerVpsInstance))
	mux.HandleFunc("POST /api/admin/vps-instances/{id}/restart", s.Auth.RequireAdmin(s.handleRestartVpsInstance))
	mux.HandleFunc("POST /api/admin/vps-instances/{id}/reset-password", s.Auth.RequireAdmin(s.handleResetVpsPassword))
	mux.HandleFunc("DELETE /api/admin/vps-instances/{id}", s.Auth.RequireAdmin(s.handleDeleteVpsInstance))

	// Admin — Servers, IP Pool & Settings
	mux.HandleFunc("GET /api/admin/servers/telemetry", s.Auth.RequireAdmin(s.handleServerTelemetry))
	mux.HandleFunc("POST /api/admin/servers/services/{id}/restart", s.Auth.RequireAdmin(s.handleRestartService))
	mux.HandleFunc("PATCH /api/admin/servers/maintenance", s.Auth.RequireAdmin(s.handleToggleMaintenance))
	mux.HandleFunc("GET /api/admin/ip-pool", s.Auth.RequireAdmin(s.handleListIpPool))
	mux.HandleFunc("POST /api/admin/ip-pool/batch", s.Auth.RequireAdmin(s.handleAddIpPoolBatch))
	mux.HandleFunc("GET /api/admin/settings", s.Auth.RequireAdmin(s.handleGetSettings))
	mux.HandleFunc("PUT /api/admin/settings", s.Auth.RequireAdmin(s.handleUpdateSettings))

	// Client Profile
	mux.HandleFunc("GET /api/client/profile", s.Auth.RequireAuth(s.handleGetProfile))
	mux.HandleFunc("PATCH /api/client/profile", s.Auth.RequireAuth(s.handleUpdateProfile))
	mux.HandleFunc("POST /api/client/profile/change-password", s.Auth.RequireAuth(s.handleChangePassword))

	// Panel — MariaDB
	mux.HandleFunc("POST /api/panel/databases", s.Auth.RequireAuth(s.handleCreateDatabase))
	mux.HandleFunc("DELETE /api/panel/databases/{name}", s.Auth.RequireAuth(s.handleDropDatabase))
	mux.HandleFunc("POST /api/panel/databases/users", s.Auth.RequireAuth(s.handleCreateDatabaseUser))

	return s.withCORS(mux)
}

func (s *Server) withCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := s.CORSOrigin
		if origin == "" {
			origin = "http://localhost:3000"
		}
		w.Header().Set("Access-Control-Allow-Origin", origin)
		w.Header().Set("Access-Control-Allow-Credentials", "true")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func writeError(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, map[string]string{"message": msg})
}

func decodeJSON(r *http.Request, dst any) error {
	dec := json.NewDecoder(http.MaxBytesReader(nil, r.Body, 1<<20))
	return dec.Decode(dst)
}

func parsePathID(r *http.Request) (int, error) {
	return strconv.Atoi(r.PathValue("id"))
}
