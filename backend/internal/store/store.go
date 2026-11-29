package store

import (
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"sync"
	"time"

	"cloudnova-api/internal/auth"
)

type User struct {
	ID           int    `json:"id"`
	Name         string `json:"name"`
	Email        string `json:"email"`
	Whatsapp     string `json:"whatsapp"`
	Role         string `json:"role"`
	Status       string `json:"status"`
	PasswordHash string `json:"passwordHash"`
	CreatedAt    string `json:"createdAt"`
}

type HostingOrder struct {
	ID                 int    `json:"id"`
	OrderCode          string `json:"orderCode"`
	CustomerName       string `json:"customerName"`
	CustomerEmail      string `json:"customerEmail"`
	CustomerWhatsapp   string `json:"customerWhatsapp"`
	Domain             string `json:"domain"`
	PackageName        string `json:"packageName"`
	PeriodMonths       int    `json:"periodMonths"`
	Total              int    `json:"total"`
	OrderedAt          string `json:"orderedAt"`
	PaymentProofNote   string `json:"paymentProofNote,omitempty"`
	IsPaid             bool   `json:"isPaid"`
	Status             string `json:"status"`
	PanelUsername      string `json:"panelUsername,omitempty"`
	PanelPassword      string `json:"panelPassword,omitempty"`
	ClientAreaPassword string `json:"clientAreaPassword,omitempty"`
	ServerIP           string `json:"serverIp,omitempty"`
	HomeRoot           string `json:"homeRoot,omitempty"`
	QuotaLabel         string `json:"quotaLabel,omitempty"`
	Nameserver1        string `json:"nameserver1,omitempty"`
	Nameserver2        string `json:"nameserver2,omitempty"`
	PanelURL           string `json:"panelUrl,omitempty"`
	ClientAreaURL      string `json:"clientAreaUrl,omitempty"`
	ActivatedAt        string `json:"activatedAt,omitempty"`
	DueAt              string `json:"dueAt,omitempty"`
	CancellationReason string `json:"cancellationReason,omitempty"`
}

type VpsInstance struct {
	ID               int     `json:"id"`
	ContainerName    string  `json:"containerName"`
	RuntimeType      string  `json:"runtimeType"`
	OSImage          string  `json:"osImage"`
	CustomerName     string  `json:"customerName"`
	CustomerEmail    string  `json:"customerEmail"`
	CustomerWhatsapp string  `json:"customerWhatsapp"`
	PackageName      string  `json:"packageName"`
	VcpuLimit        int     `json:"vcpuLimit"`
	RamGbLimit       int     `json:"ramGbLimit"`
	DiskGbLimit      int     `json:"diskGbLimit"`
	RamUsedGb        float64 `json:"ramUsedGb"`
	DiskUsedGb       float64 `json:"diskUsedGb"`
	InternalIP       string  `json:"internalIp"`
	PublicIP         string  `json:"publicIp"`
	NatPort          int     `json:"natPort"`
	Username         string  `json:"username"`
	Password         string  `json:"password"`
	PowerState       string  `json:"powerState"`
	IsSuspended      bool    `json:"isSuspended"`
	StartedAt        string  `json:"startedAt"`
	DueAt            string  `json:"dueAt"`
}

type IpPoolEntry struct {
	ID             int    `json:"id"`
	PublicIP       string `json:"publicIp"`
	NatPort        int    `json:"natPort"`
	Protocol       string `json:"protocol"`
	Status         string `json:"status"`
	AssignedTarget string `json:"assignedTarget,omitempty"`
	CustomerName   string `json:"customerName,omitempty"`
	InternalTarget string `json:"internalTarget,omitempty"`
	Note           string `json:"note,omitempty"`
}

type SystemSettings struct {
	BrandName              string `json:"brandName"`
	AdminWhatsapp          string `json:"adminWhatsapp"`
	SupportEmail           string `json:"supportEmail"`
	Nameserver1            string `json:"nameserver1"`
	Nameserver2            string `json:"nameserver2"`
	PublicNatIP            string `json:"publicNatIp"`
	PanelURL               string `json:"panelUrl"`
	ClientAreaURL          string `json:"clientAreaUrl"`
	PowerDnsEndpoint       string `json:"powerDnsEndpoint"`
	CloudflareZoneID       string `json:"cloudflareZoneId"`
	ReminderDaysBeforeDue  int    `json:"reminderDaysBeforeDue"`
	AutoSuspendAfterDays   int    `json:"autoSuspendAfterDays"`
	AutoTerminateAfterDays int    `json:"autoTerminateAfterDays"`
	MaintenanceMode        bool   `json:"maintenanceMode"`
}

type State struct {
	NextID        int            `json:"nextId"`
	Users         []User         `json:"users"`
	HostingOrders []HostingOrder `json:"hostingOrders"`
	VpsInstances  []VpsInstance  `json:"vpsInstances"`
	IpPool        []IpPoolEntry  `json:"ipPool"`
	Settings      SystemSettings `json:"settings"`
}

// shortcut: JSON file store avoids CGO/driver setup for MVP; migrate to MariaDB/SQLite when concurrency exceeds single-host admin load.
type Store struct {
	mu   sync.RWMutex
	path string
	data State
}

func Open(path, adminEmail, adminPassword, publicIP string) (*Store, error) {
	s := &Store{path: path}
	raw, err := os.ReadFile(path)
	if err == nil {
		if err := json.Unmarshal(raw, &s.data); err != nil {
			return nil, err
		}
		return s, nil
	}
	if !errors.Is(err, os.ErrNotExist) {
		return nil, err
	}

	hash, err := auth.HashPassword(adminPassword)
	if err != nil {
		return nil, err
	}
	today := time.Now().Format("2006-01-02")
	s.data = State{
		NextID: 10,
		Users: []User{
			{
				ID:           1,
				Name:         "Admin CloudNova",
				Email:        adminEmail,
				Whatsapp:     "6281234567890",
				Role:         "admin",
				Status:       "active",
				PasswordHash: hash,
				CreatedAt:    today,
			},
		},
		HostingOrders: []HostingOrder{},
		VpsInstances:  []VpsInstance{},
		IpPool: []IpPoolEntry{
			{ID: 1, PublicIP: publicIP, NatPort: 2201, Protocol: "SSH", Status: "available", Note: "Slot SSH NAT LXD"},
			{ID: 2, PublicIP: publicIP, NatPort: 2202, Protocol: "SSH", Status: "available", Note: "Slot SSH NAT LXD"},
			{ID: 3, PublicIP: publicIP, NatPort: 2203, Protocol: "SSH", Status: "available", Note: "Slot SSH NAT LXD"},
		},
		Settings: SystemSettings{
			BrandName:              "CloudNova",
			AdminWhatsapp:          "6281234567890",
			SupportEmail:           "support@cloudnova.id",
			Nameserver1:            "ns1.cloudnova.id",
			Nameserver2:            "ns2.cloudnova.id",
			PublicNatIP:            publicIP,
			PanelURL:               "https://panel.cloudnova.id",
			ClientAreaURL:          "https://cloudnova.id/login",
			PowerDnsEndpoint:       "http://10.120.44.10:8081/api/v1",
			ReminderDaysBeforeDue:  3,
			AutoSuspendAfterDays:   3,
			AutoTerminateAfterDays: 14,
		},
	}

	if err := s.saveLocked(); err != nil {
		return nil, err
	}
	return s, nil
}

func (s *Store) Read(fn func(*State)) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	fn(&s.data)
}

func (s *Store) Update(fn func(*State) error) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if err := fn(&s.data); err != nil {
		return err
	}
	return s.saveLocked()
}

func (s *Store) saveLocked() error {
	if s.path == "" {
		return nil
	}
	dir := filepath.Dir(s.path)
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return err
	}
	raw, err := json.MarshalIndent(s.data, "", "  ")
	if err != nil {
		return err
	}
	tmp, err := os.CreateTemp(dir, "state-*.tmp")
	if err != nil {
		return err
	}
	tmpName := tmp.Name()
	if _, err := tmp.Write(raw); err != nil {
		_ = tmp.Close()
		_ = os.Remove(tmpName)
		return err
	}
	if err := tmp.Close(); err != nil {
		_ = os.Remove(tmpName)
		return err
	}
	return os.Rename(tmpName, s.path)
}
