package api

import (
	"errors"
	"net/http"
	"strings"

	"cloudnova-api/internal/auth"
	"cloudnova-api/internal/store"
)

func (s *Server) handleGetProfile(w http.ResponseWriter, r *http.Request) {
	claims := auth.FromContext(r.Context())
	var user *store.User
	s.Store.Read(func(st *store.State) {
		for i := range st.Users {
			if st.Users[i].ID == claims.UserID {
				cp := st.Users[i]
				user = &cp
				return
			}
		}
	})
	if user == nil {
		writeError(w, http.StatusNotFound, "pengguna tidak ditemukan")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"id":       user.ID,
		"name":     user.Name,
		"email":    user.Email,
		"whatsapp": user.Whatsapp,
		"role":     user.Role,
	})
}

func (s *Server) handleUpdateProfile(w http.ResponseWriter, r *http.Request) {
	claims := auth.FromContext(r.Context())
	var body struct {
		Name     string `json:"name"`
		Whatsapp string `json:"whatsapp"`
	}
	if err := decodeJSON(r, &body); err != nil {
		writeError(w, http.StatusBadRequest, "format JSON tidak valid")
		return
	}
	err := s.Store.Update(func(st *store.State) error {
		for i := range st.Users {
			if st.Users[i].ID == claims.UserID {
				if name := strings.TrimSpace(body.Name); name != "" {
					st.Users[i].Name = name
				}
				if wa := strings.TrimSpace(body.Whatsapp); wa != "" {
					st.Users[i].Whatsapp = wa
				}
				return nil
			}
		}
		return errors.New("pengguna tidak ditemukan")
	})
	if err != nil {
		writeError(w, http.StatusNotFound, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"status": "updated"})
}

func (s *Server) handleChangePassword(w http.ResponseWriter, r *http.Request) {
	claims := auth.FromContext(r.Context())
	var body struct {
		CurrentPassword string `json:"currentPassword"`
		NewPassword     string `json:"newPassword"`
	}
	if err := decodeJSON(r, &body); err != nil || len(body.NewPassword) < 8 {
		writeError(w, http.StatusBadRequest, "kata sandi baru minimal 8 karakter")
		return
	}
	newHash, err := auth.HashPassword(body.NewPassword)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "gagal memproses kata sandi")
		return
	}
	err = s.Store.Update(func(st *store.State) error {
		for i := range st.Users {
			if st.Users[i].ID == claims.UserID {
				if !auth.VerifyPassword(st.Users[i].PasswordHash, body.CurrentPassword) {
					return errors.New("kata sandi saat ini salah")
				}
				st.Users[i].PasswordHash = newHash
				return nil
			}
		}
		return errors.New("pengguna tidak ditemukan")
	})
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"status": "password_changed"})
}

func (s *Server) handleCreateDatabase(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Name string `json:"name"`
	}
	if err := decodeJSON(r, &body); err != nil {
		writeError(w, http.StatusBadRequest, "format JSON tidak valid")
		return
	}
	if err := s.Driver.CreateMariaDb(r.Context(), strings.TrimSpace(body.Name)); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusCreated, map[string]string{"name": strings.TrimSpace(body.Name)})
}

func (s *Server) handleDropDatabase(w http.ResponseWriter, r *http.Request) {
	name := r.PathValue("name")
	if err := s.Driver.DropMariaDb(r.Context(), name); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"deleted": name})
}

func (s *Server) handleCreateDatabaseUser(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Username   string `json:"username"`
		Password   string `json:"password"`
		Database   string `json:"database"`
		Privileges string `json:"privileges"`
	}
	if err := decodeJSON(r, &body); err != nil || len(body.Password) < 6 {
		writeError(w, http.StatusBadRequest, "username, database, dan password (min. 6 karakter) wajib diisi")
		return
	}
	if err := s.Driver.CreateMariaDbUser(r.Context(), body.Username, body.Password, body.Database, body.Privileges); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusCreated, map[string]string{"username": body.Username, "database": body.Database})
}
