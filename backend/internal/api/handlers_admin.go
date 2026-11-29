package api

import (
	"errors"
	"fmt"
	"net/http"
	"strings"
	"time"

	"cloudnova-api/internal/driver"
	"cloudnova-api/internal/store"
)

func (s *Server) handleListHostingOrders(w http.ResponseWriter, _ *http.Request) {
	var list []store.HostingOrder
	s.Store.Read(func(st *store.State) {
		list = append([]store.HostingOrder{}, st.HostingOrders...)
	})
	writeJSON(w, http.StatusOK, list)
}

func (s *Server) handleCreateHostingOrder(w http.ResponseWriter, r *http.Request) {
	var body struct {
		CustomerName     string `json:"customerName"`
		CustomerEmail    string `json:"customerEmail"`
		CustomerWhatsapp string `json:"customerWhatsapp"`
		Domain           string `json:"domain"`
		PackageName      string `json:"packageName"`
		PeriodMonths     int    `json:"periodMonths"`
		Total            int    `json:"total"`
		PaymentProofNote string `json:"paymentProofNote"`
		IsPaid           bool   `json:"isPaid"`
	}
	if err := decodeJSON(r, &body); err != nil {
		writeError(w, http.StatusBadRequest, "format JSON tidak valid")
		return
	}
	domain := strings.ToLower(strings.TrimSpace(body.Domain))
	if err := driver.ValidateDomain(domain); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	if strings.TrimSpace(body.CustomerName) == "" || body.PeriodMonths <= 0 {
		writeError(w, http.StatusBadRequest, "nama pelanggan dan durasi wajib diisi")
		return
	}

	var created store.HostingOrder
	err := s.Store.Update(func(st *store.State) error {
		st.NextID++
		today := time.Now().Format("2006-01-02")
		status := "waiting_payment"
		if body.IsPaid {
			status = "waiting_provision"
		}
		created = store.HostingOrder{
			ID:               st.NextID,
			OrderCode:        fmt.Sprintf("ORD-%s-SH%03d", strings.ReplaceAll(today, "-", ""), st.NextID),
			CustomerName:     strings.TrimSpace(body.CustomerName),
			CustomerEmail:    strings.TrimSpace(body.CustomerEmail),
			CustomerWhatsapp: strings.TrimSpace(body.CustomerWhatsapp),
			Domain:           domain,
			PackageName:      body.PackageName,
			PeriodMonths:     body.PeriodMonths,
			Total:            body.Total,
			OrderedAt:        today,
			PaymentProofNote: strings.TrimSpace(body.PaymentProofNote),
			IsPaid:           body.IsPaid,
			Status:           status,
		}
		st.HostingOrders = append([]store.HostingOrder{created}, st.HostingOrders...)
		return nil
	})
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusCreated, created)
}

func (s *Server) handleVerifyHostingOrderWA(w http.ResponseWriter, r *http.Request) {
	id, err := parsePathID(r)
	if err != nil {
		writeError(w, http.StatusBadRequest, "ID pesanan tidak valid")
		return
	}
	var body struct {
		ProofNote string `json:"proofNote"`
	}
	_ = decodeJSON(r, &body)

	var updated store.HostingOrder
	err = s.Store.Update(func(st *store.State) error {
		for i := range st.HostingOrders {
			if st.HostingOrders[i].ID == id {
				st.HostingOrders[i].IsPaid = true
				st.HostingOrders[i].Status = "waiting_provision"
				if note := strings.TrimSpace(body.ProofNote); note != "" {
					st.HostingOrders[i].PaymentProofNote = note
				}
				updated = st.HostingOrders[i]
				return nil
			}
		}
		return errors.New("pesanan tidak ditemukan")
	})
	if err != nil {
		writeError(w, http.StatusNotFound, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, updated)
}

func (s *Server) handleProvisionHostingOrder(w http.ResponseWriter, r *http.Request) {
	id, err := parsePathID(r)
	if err != nil {
		writeError(w, http.StatusBadRequest, "ID pesanan tidak valid")
		return
	}
	var body struct {
		PanelUsername      string `json:"panelUsername"`
		PanelPassword      string `json:"panelPassword"`
		ClientAreaPassword string `json:"clientAreaPassword"`
		ServerIP           string `json:"serverIp"`
		Nameserver1        string `json:"nameserver1"`
		Nameserver2        string `json:"nameserver2"`
	}
	if err := decodeJSON(r, &body); err != nil {
		writeError(w, http.StatusBadRequest, "format JSON tidak valid")
		return
	}

	var target store.HostingOrder
	var settings store.SystemSettings
	found := false
	s.Store.Read(func(st *store.State) {
		settings = st.Settings
		for _, o := range st.HostingOrders {
			if o.ID == id {
				target = o
				found = true
				break
			}
		}
	})
	if !found {
		writeError(w, http.StatusNotFound, "pesanan tidak ditemukan")
		return
	}

	username := strings.TrimSpace(body.PanelUsername)
	homeRoot := "/users/" + username + "/public_html"
	if err := s.Driver.ProvisionHosting(r.Context(), driver.ProvisionHostingSpec{
		Domain:   target.Domain,
		Username: username,
		Password: body.PanelPassword,
		HomeRoot: homeRoot,
	}); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	now := time.Now()
	var updated store.HostingOrder
	err = s.Store.Update(func(st *store.State) error {
		for i := range st.HostingOrders {
			if st.HostingOrders[i].ID == id {
				o := &st.HostingOrders[i]
				o.Status = "active"
				o.IsPaid = true
				o.PanelUsername = username
				o.PanelPassword = body.PanelPassword
				o.ClientAreaPassword = body.ClientAreaPassword
				o.ServerIP = fallbackStr(body.ServerIP, settings.PublicNatIP)
				o.HomeRoot = homeRoot
				o.Nameserver1 = fallbackStr(body.Nameserver1, settings.Nameserver1)
				o.Nameserver2 = fallbackStr(body.Nameserver2, settings.Nameserver2)
				o.PanelURL = settings.PanelURL
				o.ClientAreaURL = settings.ClientAreaURL
				o.ActivatedAt = now.Format("2006-01-02")
				o.DueAt = now.AddDate(0, o.PeriodMonths, 0).Format("2006-01-02")
				updated = *o
				return nil
			}
		}
		return errors.New("pesanan tidak ditemukan")
	})
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, updated)
}

func (s *Server) handleCancelHostingOrder(w http.ResponseWriter, r *http.Request) {
	id, err := parsePathID(r)
	if err != nil {
		writeError(w, http.StatusBadRequest, "ID pesanan tidak valid")
		return
	}
	var body struct {
		Reason string `json:"reason"`
	}
	_ = decodeJSON(r, &body)

	var updated store.HostingOrder
	err = s.Store.Update(func(st *store.State) error {
		for i := range st.HostingOrders {
			if st.HostingOrders[i].ID == id {
				st.HostingOrders[i].Status = "cancelled"
				st.HostingOrders[i].CancellationReason = body.Reason
				updated = st.HostingOrders[i]
				return nil
			}
		}
		return errors.New("pesanan tidak ditemukan")
	})
	if err != nil {
		writeError(w, http.StatusNotFound, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, updated)
}

func (s *Server) handleListVpsInstances(w http.ResponseWriter, _ *http.Request) {
	var list []store.VpsInstance
	s.Store.Read(func(st *store.State) {
		list = append([]store.VpsInstance{}, st.VpsInstances...)
	})
	writeJSON(w, http.StatusOK, list)
}

func (s *Server) handleCreateVpsInstance(w http.ResponseWriter, r *http.Request) {
	var body struct {
		ContainerName    string `json:"containerName"`
		RuntimeType      string `json:"runtimeType"`
		OSImage          string `json:"osImage"`
		CustomerName     string `json:"customerName"`
		CustomerEmail    string `json:"customerEmail"`
		CustomerWhatsapp string `json:"customerWhatsapp"`
		PackageName      string `json:"packageName"`
		VcpuLimit        int    `json:"vcpuLimit"`
		RamGbLimit       int    `json:"ramGbLimit"`
		DiskGbLimit      int    `json:"diskGbLimit"`
		NatPort          int    `json:"natPort"`
		Username         string `json:"username"`
		Password         string `json:"password"`
		PeriodMonths     int    `json:"periodMonths"`
	}
	if err := decodeJSON(r, &body); err != nil {
		writeError(w, http.StatusBadRequest, "format JSON tidak valid")
		return
	}
	if body.VcpuLimit <= 0 || body.RamGbLimit <= 0 || body.DiskGbLimit <= 0 || body.NatPort < 1024 {
		writeError(w, http.StatusBadRequest, "limit CPU/RAM/Disk dan port NAT (>=1024) wajib valid")
		return
	}
	if body.PeriodMonths <= 0 {
		body.PeriodMonths = 1
	}

	internalIP, err := s.Driver.CreateVps(r.Context(), driver.CreateVpsSpec{
		ContainerName: body.ContainerName,
		OSImage:       body.OSImage,
		VcpuLimit:     body.VcpuLimit,
		RamGbLimit:    body.RamGbLimit,
		DiskGbLimit:   body.DiskGbLimit,
		NatPort:       body.NatPort,
		Username:      body.Username,
		Password:      body.Password,
	})
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	now := time.Now()
	var created store.VpsInstance
	err = s.Store.Update(func(st *store.State) error {
		st.NextID++
		created = store.VpsInstance{
			ID:               st.NextID,
			ContainerName:    body.ContainerName,
			RuntimeType:      fallbackStr(body.RuntimeType, "lxd_linux"),
			OSImage:          fallbackStr(body.OSImage, "Ubuntu 22.04 LTS"),
			CustomerName:     body.CustomerName,
			CustomerEmail:    body.CustomerEmail,
			CustomerWhatsapp: body.CustomerWhatsapp,
			PackageName:      fallbackStr(body.PackageName, "VPS Linux Basic"),
			VcpuLimit:        body.VcpuLimit,
			RamGbLimit:       body.RamGbLimit,
			DiskGbLimit:      body.DiskGbLimit,
			InternalIP:       internalIP,
			PublicIP:         st.Settings.PublicNatIP,
			NatPort:          body.NatPort,
			Username:         body.Username,
			Password:         body.Password,
			PowerState:       "running",
			StartedAt:        now.Format("2006-01-02"),
			DueAt:            now.AddDate(0, body.PeriodMonths, 0).Format("2006-01-02"),
		}
		st.VpsInstances = append([]store.VpsInstance{created}, st.VpsInstances...)
		for i := range st.IpPool {
			if st.IpPool[i].NatPort == body.NatPort {
				st.IpPool[i].Status = "assigned"
				st.IpPool[i].AssignedTarget = created.ContainerName
				st.IpPool[i].CustomerName = created.CustomerName
				st.IpPool[i].InternalTarget = internalIP + ":22"
			}
		}
		return nil
	})
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusCreated, created)
}

func (s *Server) handlePowerVpsInstance(w http.ResponseWriter, r *http.Request) {
	id, err := parsePathID(r)
	if err != nil {
		writeError(w, http.StatusBadRequest, "ID VPS tidak valid")
		return
	}
	var body struct {
		Action string `json:"action"`
	}
	if err := decodeJSON(r, &body); err != nil {
		writeError(w, http.StatusBadRequest, "format JSON tidak valid")
		return
	}
	if body.Action != "start" && body.Action != "stop" {
		writeError(w, http.StatusBadRequest, "action harus 'start' atau 'stop'")
		return
	}

	var containerName string
	s.Store.Read(func(st *store.State) {
		for _, v := range st.VpsInstances {
			if v.ID == id {
				containerName = v.ContainerName
				break
			}
		}
	})
	if containerName == "" {
		writeError(w, http.StatusNotFound, "instance VPS tidak ditemukan")
		return
	}
	if err := s.Driver.PowerVps(r.Context(), containerName, body.Action); err != nil {
		writeError(w, http.StatusBadGateway, err.Error())
		return
	}

	nextState := "stopped"
	if body.Action == "start" {
		nextState = "running"
	}
	_ = s.Store.Update(func(st *store.State) error {
		for i := range st.VpsInstances {
			if st.VpsInstances[i].ID == id {
				st.VpsInstances[i].PowerState = nextState
			}
		}
		return nil
	})
	writeJSON(w, http.StatusOK, map[string]string{"containerName": containerName, "powerState": nextState})
}

func (s *Server) handleRestartVpsInstance(w http.ResponseWriter, r *http.Request) {
	id, err := parsePathID(r)
	if err != nil {
		writeError(w, http.StatusBadRequest, "ID VPS tidak valid")
		return
	}
	var containerName string
	s.Store.Read(func(st *store.State) {
		for _, v := range st.VpsInstances {
			if v.ID == id {
				containerName = v.ContainerName
				break
			}
		}
	})
	if containerName == "" {
		writeError(w, http.StatusNotFound, "instance VPS tidak ditemukan")
		return
	}
	if err := s.Driver.PowerVps(r.Context(), containerName, "restart"); err != nil {
		writeError(w, http.StatusBadGateway, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"containerName": containerName, "status": "restarted"})
}

func (s *Server) handleResetVpsPassword(w http.ResponseWriter, r *http.Request) {
	id, err := parsePathID(r)
	if err != nil {
		writeError(w, http.StatusBadRequest, "ID VPS tidak valid")
		return
	}
	var body struct {
		Password string `json:"password"`
	}
	if err := decodeJSON(r, &body); err != nil || len(body.Password) < 8 {
		writeError(w, http.StatusBadRequest, "password baru minimal 8 karakter")
		return
	}

	var vps *store.VpsInstance
	s.Store.Read(func(st *store.State) {
		for i := range st.VpsInstances {
			if st.VpsInstances[i].ID == id {
				cp := st.VpsInstances[i]
				vps = &cp
				break
			}
		}
	})
	if vps == nil {
		writeError(w, http.StatusNotFound, "instance VPS tidak ditemukan")
		return
	}
	if err := s.Driver.ResetVpsPassword(r.Context(), vps.ContainerName, vps.Username, body.Password); err != nil {
		writeError(w, http.StatusBadGateway, err.Error())
		return
	}
	_ = s.Store.Update(func(st *store.State) error {
		for i := range st.VpsInstances {
			if st.VpsInstances[i].ID == id {
				st.VpsInstances[i].Password = body.Password
			}
		}
		return nil
	})
	writeJSON(w, http.StatusOK, map[string]string{"status": "password_updated"})
}

func (s *Server) handleDeleteVpsInstance(w http.ResponseWriter, r *http.Request) {
	id, err := parsePathID(r)
	if err != nil {
		writeError(w, http.StatusBadRequest, "ID VPS tidak valid")
		return
	}
	var target *store.VpsInstance
	s.Store.Read(func(st *store.State) {
		for i := range st.VpsInstances {
			if st.VpsInstances[i].ID == id {
				cp := st.VpsInstances[i]
				target = &cp
				break
			}
		}
	})
	if target == nil {
		writeError(w, http.StatusNotFound, "instance VPS tidak ditemukan")
		return
	}
	if err := s.Driver.DeleteVps(r.Context(), target.ContainerName); err != nil {
		writeError(w, http.StatusBadGateway, err.Error())
		return
	}
	_ = s.Store.Update(func(st *store.State) error {
		next := st.VpsInstances[:0]
		for _, v := range st.VpsInstances {
			if v.ID != id {
				next = append(next, v)
			}
		}
		st.VpsInstances = next
		for i := range st.IpPool {
			if st.IpPool[i].NatPort == target.NatPort {
				st.IpPool[i].Status = "available"
				st.IpPool[i].AssignedTarget = ""
				st.IpPool[i].CustomerName = ""
				st.IpPool[i].InternalTarget = ""
			}
		}
		return nil
	})
	writeJSON(w, http.StatusOK, map[string]string{"status": "deleted"})
}

func (s *Server) handleServerTelemetry(w http.ResponseWriter, r *http.Request) {
	var maintenance bool
	s.Store.Read(func(st *store.State) { maintenance = st.Settings.MaintenanceMode })
	writeJSON(w, http.StatusOK, map[string]any{
		"telemetry":       s.Driver.Telemetry(r.Context()),
		"maintenanceMode": maintenance,
	})
}

func (s *Server) handleRestartService(w http.ResponseWriter, r *http.Request) {
	serviceID := r.PathValue("id")
	if err := s.Driver.RestartService(r.Context(), serviceID); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"service": serviceID, "status": "restarted"})
}

func (s *Server) handleToggleMaintenance(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Enabled bool `json:"enabled"`
	}
	if err := decodeJSON(r, &body); err != nil {
		writeError(w, http.StatusBadRequest, "format JSON tidak valid")
		return
	}
	_ = s.Store.Update(func(st *store.State) error {
		st.Settings.MaintenanceMode = body.Enabled
		return nil
	})
	writeJSON(w, http.StatusOK, map[string]bool{"maintenanceMode": body.Enabled})
}

func (s *Server) handleListIpPool(w http.ResponseWriter, _ *http.Request) {
	var list []store.IpPoolEntry
	s.Store.Read(func(st *store.State) { list = append([]store.IpPoolEntry{}, st.IpPool...) })
	writeJSON(w, http.StatusOK, list)
}

func (s *Server) handleAddIpPoolBatch(w http.ResponseWriter, r *http.Request) {
	var body struct {
		PublicIP  string `json:"publicIp"`
		StartPort int    `json:"startPort"`
		Count     int    `json:"count"`
		Protocol  string `json:"protocol"`
	}
	if err := decodeJSON(r, &body); err != nil || body.StartPort < 1024 || body.Count <= 0 || body.Count > 50 {
		writeError(w, http.StatusBadRequest, "rentang port tidak valid (startPort >= 1024, count 1..50)")
		return
	}
	var added []store.IpPoolEntry
	_ = s.Store.Update(func(st *store.State) error {
		for i := 0; i < body.Count; i++ {
			st.NextID++
			entry := store.IpPoolEntry{
				ID:       st.NextID,
				PublicIP: fallbackStr(body.PublicIP, st.Settings.PublicNatIP),
				NatPort:  body.StartPort + i,
				Protocol: fallbackStr(body.Protocol, "SSH"),
				Status:   "available",
			}
			st.IpPool = append(st.IpPool, entry)
			added = append(added, entry)
		}
		return nil
	})
	writeJSON(w, http.StatusCreated, added)
}

func (s *Server) handleGetSettings(w http.ResponseWriter, _ *http.Request) {
	var settings store.SystemSettings
	s.Store.Read(func(st *store.State) { settings = st.Settings })
	writeJSON(w, http.StatusOK, settings)
}

func (s *Server) handleUpdateSettings(w http.ResponseWriter, r *http.Request) {
	var body store.SystemSettings
	if err := decodeJSON(r, &body); err != nil {
		writeError(w, http.StatusBadRequest, "format JSON tidak valid")
		return
	}
	_ = s.Store.Update(func(st *store.State) error {
		st.Settings = body
		return nil
	})
	writeJSON(w, http.StatusOK, body)
}

func fallbackStr(value, def string) string {
	if strings.TrimSpace(value) != "" {
		return strings.TrimSpace(value)
	}
	return def
}
