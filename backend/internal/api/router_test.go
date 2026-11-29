package api

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"testing"

	"cloudnova-api/internal/auth"
	"cloudnova-api/internal/driver"
	"cloudnova-api/internal/store"
)

func newTestServer(t *testing.T) http.Handler {
	t.Helper()
	st, err := store.Open(filepath.Join(t.TempDir(), "state.json"), "admin@cloudnova.id", "AdminPass123!", "103.147.22.45")
	if err != nil {
		t.Fatalf("open store: %v", err)
	}
	srv := &Server{
		Store:      st,
		Auth:       auth.NewService("test-secret-32-bytes-minimum-key!", false),
		Driver:     driver.NewDryRun(),
		CORSOrigin: "http://localhost:3000",
	}
	return srv.Handler()
}

func doJSON(t *testing.T, h http.Handler, method, path, token string, body any) *httptest.ResponseRecorder {
	t.Helper()
	var buf bytes.Buffer
	if body != nil {
		if err := json.NewEncoder(&buf).Encode(body); err != nil {
			t.Fatal(err)
		}
	}
	req := httptest.NewRequest(method, path, &buf)
	req.Header.Set("Content-Type", "application/json")
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	return rec
}

func TestHealthAndAuthFlow(t *testing.T) {
	h := newTestServer(t)

	res := doJSON(t, h, http.MethodGet, "/api/health", "", nil)
	if res.Code != http.StatusOK {
		t.Fatalf("expected 200 health, got %d", res.Code)
	}

	// Admin login
	loginRes := doJSON(t, h, http.MethodPost, "/api/auth/login", "", map[string]string{
		"email":    "admin@cloudnova.id",
		"password": "AdminPass123!",
	})
	if loginRes.Code != http.StatusOK {
		t.Fatalf("expected 200 login, got %d: %s", loginRes.Code, loginRes.Body.String())
	}
	var loginPayload struct {
		Token string `json:"token"`
	}
	_ = json.Unmarshal(loginRes.Body.Bytes(), &loginPayload)
	if loginPayload.Token == "" {
		t.Fatal("expected non-empty JWT token")
	}

	// Register client and verify client cannot hit /api/admin/*
	regRes := doJSON(t, h, http.MethodPost, "/api/auth/register", "", map[string]string{
		"name":     "Budi",
		"email":    "budi@example.com",
		"whatsapp": "081398765402",
		"password": "ClientPass123!",
	})
	if regRes.Code != http.StatusCreated {
		t.Fatalf("expected 201 register, got %d", regRes.Code)
	}
	clientLogin := doJSON(t, h, http.MethodPost, "/api/auth/login", "", map[string]string{
		"email":    "budi@example.com",
		"password": "ClientPass123!",
	})
	var clientPayload struct {
		Token string `json:"token"`
	}
	_ = json.Unmarshal(clientLogin.Body.Bytes(), &clientPayload)

	forbidden := doJSON(t, h, http.MethodGet, "/api/admin/vps-instances", clientPayload.Token, nil)
	if forbidden.Code != http.StatusForbidden {
		t.Fatalf("expected 403 for client on admin route, got %d", forbidden.Code)
	}

	// Admin creates a VPS LXD container and rejects invalid container names
	badVps := doJSON(t, h, http.MethodPost, "/api/admin/vps-instances", loginPayload.Token, map[string]any{
		"containerName": "bad;rm -rf /",
		"vcpuLimit":     1,
		"ramGbLimit":    2,
		"diskGbLimit":   15,
		"natPort":       2201,
		"username":      "user_budi",
		"password":      "VpsPass123!",
	})
	if badVps.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 for invalid container name, got %d", badVps.Code)
	}

	goodVps := doJSON(t, h, http.MethodPost, "/api/admin/vps-instances", loginPayload.Token, map[string]any{
		"containerName":    "vps-budi01",
		"osImage":          "Ubuntu 22.04 LTS",
		"customerName":     "Budi",
		"customerWhatsapp": "081398765402",
		"vcpuLimit":        2,
		"ramGbLimit":       3,
		"diskGbLimit":      20,
		"natPort":          2201,
		"username":         "user_budi",
		"password":         "VpsPass123!",
	})
	if goodVps.Code != http.StatusCreated {
		t.Fatalf("expected 201 create VPS, got %d: %s", goodVps.Code, goodVps.Body.String())
	}
}
