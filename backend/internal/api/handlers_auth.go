package api

import (
	"errors"
	"net/http"
	"strings"
	"time"

	"cloudnova-api/internal/auth"
	"cloudnova-api/internal/store"
)

func (s *Server) handleHealth(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]any{
		"status": "ok",
		"brand":  "CloudNova",
		"driver": s.Driver.Mode(),
		"time":   time.Now().UTC().Format(time.RFC3339),
	})
}

func (s *Server) handleLogin(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if err := decodeJSON(r, &body); err != nil {
		writeError(w, http.StatusBadRequest, "format JSON tidak valid")
		return
	}
	email := strings.ToLower(strings.TrimSpace(body.Email))

	var found *store.User
	s.Store.Read(func(st *store.State) {
		for i := range st.Users {
			if strings.ToLower(st.Users[i].Email) == email {
				u := st.Users[i]
				found = &u
				return
			}
		}
	})

	if found == nil || !auth.VerifyPassword(found.PasswordHash, body.Password) {
		writeError(w, http.StatusUnauthorized, "email atau kata sandi salah")
		return
	}
	if found.Status != "active" {
		writeError(w, http.StatusForbidden, "akun sedang ditangguhkan")
		return
	}

	token, err := s.Auth.Sign(auth.Claims{
		UserID: found.ID,
		Email:  found.Email,
		Name:   found.Name,
		Role:   found.Role,
		Exp:    time.Now().Add(24 * time.Hour).Unix(),
	})
	if err != nil {
		writeError(w, http.StatusInternalServerError, "gagal membuat sesi login")
		return
	}
	s.Auth.SetSessionCookies(w, token, found.Role)

	writeJSON(w, http.StatusOK, map[string]any{
		"token": token,
		"user": map[string]any{
			"id":        found.ID,
			"name":      found.Name,
			"email":     found.Email,
			"role":      found.Role,
			"status":    found.Status,
			"createdAt": found.CreatedAt,
		},
	})
}

func (s *Server) handleRegister(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Name     string `json:"name"`
		Email    string `json:"email"`
		Whatsapp string `json:"whatsapp"`
		Password string `json:"password"`
	}
	if err := decodeJSON(r, &body); err != nil {
		writeError(w, http.StatusBadRequest, "format JSON tidak valid")
		return
	}
	email := strings.ToLower(strings.TrimSpace(body.Email))
	if strings.TrimSpace(body.Name) == "" || !strings.Contains(email, "@") || len(body.Password) < 8 {
		writeError(w, http.StatusBadRequest, "nama, email valid, dan kata sandi min. 8 karakter wajib diisi")
		return
	}

	hash, err := auth.HashPassword(body.Password)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "gagal memproses kata sandi")
		return
	}

	var created store.User
	err = s.Store.Update(func(st *store.State) error {
		for _, u := range st.Users {
			if strings.ToLower(u.Email) == email {
				return errors.New("email sudah terdaftar")
			}
		}
		st.NextID++
		created = store.User{
			ID:           st.NextID,
			Name:         strings.TrimSpace(body.Name),
			Email:        email,
			Whatsapp:     strings.TrimSpace(body.Whatsapp),
			Role:         "client",
			Status:       "active",
			PasswordHash: hash,
			CreatedAt:    time.Now().Format("2006-01-02"),
		}
		st.Users = append(st.Users, created)
		return nil
	})
	if err != nil {
		writeError(w, http.StatusConflict, err.Error())
		return
	}

	writeJSON(w, http.StatusCreated, map[string]any{
		"id":        created.ID,
		"name":      created.Name,
		"email":     created.Email,
		"role":      created.Role,
		"status":    created.Status,
		"createdAt": created.CreatedAt,
	})
}

func (s *Server) handleLogout(w http.ResponseWriter, _ *http.Request) {
	s.Auth.ClearSessionCookies(w)
	writeJSON(w, http.StatusOK, map[string]string{"status": "logged_out"})
}

func (s *Server) handleMe(w http.ResponseWriter, r *http.Request) {
	claims := auth.FromContext(r.Context())
	writeJSON(w, http.StatusOK, map[string]any{
		"id":    claims.UserID,
		"name":  claims.Name,
		"email": claims.Email,
		"role":  claims.Role,
	})
}
