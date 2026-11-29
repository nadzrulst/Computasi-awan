package auth

import (
	"context"
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"net/http"
	"strings"
	"time"
)

type Claims struct {
	UserID int    `json:"uid"`
	Email  string `json:"email"`
	Name   string `json:"name"`
	Role   string `json:"role"`
	Exp    int64  `json:"exp"`
}

type contextKey string

const claimsKey contextKey = "cloudnova_claims"

type Service struct {
	secret []byte
	secure bool
}

func NewService(secret string, secureCookies bool) *Service {
	return &Service{secret: []byte(secret), secure: secureCookies}
}

// shortcut: salted iterated SHA-256 keeps zero external deps; swap to bcrypt/argon2id if high-value public signups grow.
func HashPassword(plain string) (string, error) {
	salt := make([]byte, 16)
	if _, err := rand.Read(salt); err != nil {
		return "", err
	}
	digest := deriveKey(salt, plain)
	return hex.EncodeToString(salt) + "$" + hex.EncodeToString(digest), nil
}

func VerifyPassword(stored, plain string) bool {
	parts := strings.Split(stored, "$")
	if len(parts) != 2 {
		return false
	}
	salt, err := hex.DecodeString(parts[0])
	if err != nil {
		return false
	}
	expected, err := hex.DecodeString(parts[1])
	if err != nil {
		return false
	}
	actual := deriveKey(salt, plain)
	return subtle.ConstantTimeCompare(expected, actual) == 1
}

func deriveKey(salt []byte, plain string) []byte {
	sum := sha256.Sum256(append(append([]byte{}, salt...), []byte(plain)...))
	buf := sum[:]
	for i := 0; i < 10000; i++ {
		next := sha256.Sum256(append(buf, salt...))
		buf = next[:]
	}
	out := make([]byte, len(buf))
	copy(out, buf)
	return out
}

func (s *Service) Sign(claims Claims) (string, error) {
	header := base64.RawURLEncoding.EncodeToString([]byte(`{"alg":"HS256","typ":"JWT"}`))
	payloadBytes, err := json.Marshal(claims)
	if err != nil {
		return "", err
	}
	payload := base64.RawURLEncoding.EncodeToString(payloadBytes)
	signingInput := header + "." + payload
	sig := s.hmacSign(signingInput)
	return signingInput + "." + sig, nil
}

func (s *Service) Verify(token string) (*Claims, error) {
	parts := strings.Split(token, ".")
	if len(parts) != 3 {
		return nil, errors.New("token tidak valid")
	}
	expected := s.hmacSign(parts[0] + "." + parts[1])
	if subtle.ConstantTimeCompare([]byte(expected), []byte(parts[2])) != 1 {
		return nil, errors.New("tanda tangan token tidak valid")
	}
	raw, err := base64.RawURLEncoding.DecodeString(parts[1])
	if err != nil {
		return nil, errors.New("payload token rusak")
	}
	var claims Claims
	if err := json.Unmarshal(raw, &claims); err != nil {
		return nil, errors.New("format klaim tidak valid")
	}
	if time.Now().Unix() > claims.Exp {
		return nil, errors.New("sesi telah berakhir")
	}
	return &claims, nil
}

func (s *Service) hmacSign(input string) string {
	mac := hmac.New(sha256.New, s.secret)
	mac.Write([]byte(input))
	return base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
}

func (s *Service) SetSessionCookies(w http.ResponseWriter, token, role string) {
	maxAge := int((24 * time.Hour).Seconds())
	http.SetCookie(w, &http.Cookie{
		Name:     "cn_token",
		Value:    token,
		Path:     "/",
		HttpOnly: true,
		Secure:   s.secure,
		SameSite: http.SameSiteLaxMode,
		MaxAge:   maxAge,
	})
	http.SetCookie(w, &http.Cookie{
		Name:     "cn_role",
		Value:    role,
		Path:     "/",
		HttpOnly: false,
		Secure:   s.secure,
		SameSite: http.SameSiteLaxMode,
		MaxAge:   maxAge,
	})
}

func (s *Service) ClearSessionCookies(w http.ResponseWriter) {
	for _, name := range []string{"cn_token", "cn_role", "cn_panel_token"} {
		http.SetCookie(w, &http.Cookie{
			Name:     name,
			Value:    "",
			Path:     "/",
			HttpOnly: name != "cn_role",
			MaxAge:   -1,
		})
	}
}

func (s *Service) ExtractClaims(r *http.Request) (*Claims, error) {
	var raw string
	if authz := r.Header.Get("Authorization"); strings.HasPrefix(authz, "Bearer ") {
		raw = strings.TrimPrefix(authz, "Bearer ")
	} else if c, err := r.Cookie("cn_token"); err == nil {
		raw = c.Value
	}
	if raw == "" {
		return nil, errors.New("autentikasi diperlukan")
	}
	return s.Verify(raw)
}

func (s *Service) RequireAuth(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		claims, err := s.ExtractClaims(r)
		if err != nil {
			writeAuthError(w, http.StatusUnauthorized, err.Error())
			return
		}
		ctx := context.WithValue(r.Context(), claimsKey, claims)
		next(w, r.WithContext(ctx))
	}
}

func (s *Service) RequireAdmin(next http.HandlerFunc) http.HandlerFunc {
	return s.RequireAuth(func(w http.ResponseWriter, r *http.Request) {
		claims := FromContext(r.Context())
		if claims == nil || claims.Role != "admin" {
			writeAuthError(w, http.StatusForbidden, "akses khusus admin")
			return
		}
		next(w, r)
	})
}

func FromContext(ctx context.Context) *Claims {
	claims, _ := ctx.Value(claimsKey).(*Claims)
	return claims
}

func writeAuthError(w http.ResponseWriter, status int, msg string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(map[string]string{"message": msg})
}
