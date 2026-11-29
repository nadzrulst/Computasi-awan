package driver

import (
	"bytes"
	"context"
	"fmt"
	"log"
	"os/exec"
	"regexp"
	"runtime"
	"strings"
)

var (
	reContainer = regexp.MustCompile(`^[a-z0-9][a-z0-9-]{1,30}$`)
	reUsername  = regexp.MustCompile(`^[a-z0-9_]{3,32}$`)
	reDomain    = regexp.MustCompile(`^[a-z0-9.-]{3,120}$`)
	reDbIdent   = regexp.MustCompile(`^[a-z0-9_]{3,64}$`)
)

type ProvisionHostingSpec struct {
	Domain   string
	Username string
	Password string
	HomeRoot string
}

type CreateVpsSpec struct {
	ContainerName string
	OSImage       string
	VcpuLimit     int
	RamGbLimit    int
	DiskGbLimit   int
	NatPort       int
	Username      string
	Password      string
}

type HostTelemetry struct {
	Hostname   string `json:"hostname"`
	OS         string `json:"os"`
	NumCPU     int    `json:"numCpu"`
	DriverMode string `json:"driverMode"`
}

// Driver abstracts real Ubuntu Server LXD / hosting-server commands from local dry-run development.
type Driver interface {
	Mode() string
	ProvisionHosting(ctx context.Context, spec ProvisionHostingSpec) error
	CreateVps(ctx context.Context, spec CreateVpsSpec) (internalIP string, err error)
	PowerVps(ctx context.Context, containerName string, action string) error
	ResetVpsPassword(ctx context.Context, containerName, username, password string) error
	DeleteVps(ctx context.Context, containerName string) error
	RestartService(ctx context.Context, serviceID string) error
	CreateMariaDb(ctx context.Context, dbName string) error
	DropMariaDb(ctx context.Context, dbName string) error
	CreateMariaDbUser(ctx context.Context, username, password, dbName, privileges string) error
	Telemetry(ctx context.Context) HostTelemetry
}

func ValidateContainer(name string) error {
	if !reContainer.MatchString(name) {
		return fmt.Errorf("nama container tidak valid: %q", name)
	}
	return nil
}

func ValidateUsername(name string) error {
	if !reUsername.MatchString(name) {
		return fmt.Errorf("username tidak valid: %q", name)
	}
	return nil
}

func ValidateDomain(domain string) error {
	if !reDomain.MatchString(domain) || strings.Contains(domain, "..") {
		return fmt.Errorf("domain tidak valid: %q", domain)
	}
	return nil
}

func ValidateDbIdent(name string) error {
	if !reDbIdent.MatchString(name) {
		return fmt.Errorf("identifier database tidak valid: %q", name)
	}
	return nil
}

// DryRunDriver logs commands safely without touching the host OS (ideal for Windows dev & unit tests).
type DryRunDriver struct{}

func NewDryRun() *DryRunDriver { return &DryRunDriver{} }

func (d *DryRunDriver) Mode() string { return "dryrun" }

func (d *DryRunDriver) ProvisionHosting(_ context.Context, spec ProvisionHostingSpec) error {
	if err := ValidateDomain(spec.Domain); err != nil {
		return err
	}
	if err := ValidateUsername(spec.Username); err != nil {
		return err
	}
	log.Printf("[dryrun] provision hosting domain=%s user=%s root=%s", spec.Domain, spec.Username, spec.HomeRoot)
	return nil
}

func (d *DryRunDriver) CreateVps(_ context.Context, spec CreateVpsSpec) (string, error) {
	if err := ValidateContainer(spec.ContainerName); err != nil {
		return "", err
	}
	if err := ValidateUsername(spec.Username); err != nil {
		return "", err
	}
	log.Printf("[dryrun] lxc launch %s %s (cpu=%d ram=%dGB disk=%dGB port=%d)",
		spec.OSImage, spec.ContainerName, spec.VcpuLimit, spec.RamGbLimit, spec.DiskGbLimit, spec.NatPort)
	return fmt.Sprintf("10.120.44.%d", 100+(spec.NatPort%100)), nil
}

func (d *DryRunDriver) PowerVps(_ context.Context, containerName, action string) error {
	if err := ValidateContainer(containerName); err != nil {
		return err
	}
	log.Printf("[dryrun] lxc %s %s", action, containerName)
	return nil
}

func (d *DryRunDriver) ResetVpsPassword(_ context.Context, containerName, username, _ string) error {
	if err := ValidateContainer(containerName); err != nil {
		return err
	}
	if err := ValidateUsername(username); err != nil {
		return err
	}
	log.Printf("[dryrun] lxc exec %s -- chpasswd (user=%s)", containerName, username)
	return nil
}

func (d *DryRunDriver) DeleteVps(_ context.Context, containerName string) error {
	if err := ValidateContainer(containerName); err != nil {
		return err
	}
	log.Printf("[dryrun] lxc delete --force %s", containerName)
	return nil
}

func (d *DryRunDriver) RestartService(_ context.Context, serviceID string) error {
	if _, ok := allowedServices[serviceID]; !ok {
		return fmt.Errorf("service tidak dikenali: %q", serviceID)
	}
	log.Printf("[dryrun] restart service=%s", serviceID)
	return nil
}

func (d *DryRunDriver) CreateMariaDb(_ context.Context, dbName string) error {
	if err := ValidateDbIdent(dbName); err != nil {
		return err
	}
	log.Printf("[dryrun] mariadb CREATE DATABASE %s", dbName)
	return nil
}

func (d *DryRunDriver) DropMariaDb(_ context.Context, dbName string) error {
	if err := ValidateDbIdent(dbName); err != nil {
		return err
	}
	log.Printf("[dryrun] mariadb DROP DATABASE %s", dbName)
	return nil
}

func (d *DryRunDriver) CreateMariaDbUser(_ context.Context, username, _, dbName, privileges string) error {
	if err := ValidateDbIdent(username); err != nil {
		return err
	}
	if err := ValidateDbIdent(dbName); err != nil {
		return err
	}
	log.Printf("[dryrun] mariadb CREATE USER %s GRANT %s ON %s", username, privileges, dbName)
	return nil
}

func (d *DryRunDriver) Telemetry(_ context.Context) HostTelemetry {
	return HostTelemetry{
		Hostname:   "ubuntu-server-01",
		OS:         runtime.GOOS + "/" + runtime.GOARCH,
		NumCPU:     runtime.NumCPU(),
		DriverMode: d.Mode(),
	}
}

type serviceTarget struct {
	inHostingContainer bool
	unitName           string
}

var allowedServices = map[string]serviceTarget{
	"openlitespeed": {inHostingContainer: true, unitName: "lsws"},
	"mariadb":       {inHostingContainer: true, unitName: "mariadb"},
	"pure-ftpd":     {inHostingContainer: true, unitName: "pure-ftpd"},
	"powerdns":      {inHostingContainer: true, unitName: "pdns"},
	"lxd":           {inHostingContainer: false, unitName: "snap.lxd.daemon"},
}

var allowedOSImages = map[string]string{
	"Ubuntu 22.04 LTS": "ubuntu:22.04",
	"Ubuntu 24.04 LTS": "ubuntu:24.04",
	"AlmaLinux 9":      "images:almalinux/9",
	"Debian 12":        "images:debian/12",
}

// LXDDriver executes real commands against Ubuntu Live Server LXD & hosting-server container.
type LXDDriver struct {
	hostingContainer string
}

func NewLXD(hostingContainer string) *LXDDriver {
	if hostingContainer == "" {
		hostingContainer = "hosting-server"
	}
	return &LXDDriver{hostingContainer: hostingContainer}
}

func (d *LXDDriver) Mode() string { return "lxd" }

func runCmd(ctx context.Context, stdin string, name string, args ...string) (string, error) {
	cmd := exec.CommandContext(ctx, name, args...)
	if stdin != "" {
		cmd.Stdin = strings.NewReader(stdin)
	}
	var out bytes.Buffer
	cmd.Stdout = &out
	cmd.Stderr = &out
	if err := cmd.Run(); err != nil {
		return out.String(), fmt.Errorf("%s %v gagal: %w (%s)", name, args, err, strings.TrimSpace(out.String()))
	}
	return strings.TrimSpace(out.String()), nil
}

func (d *LXDDriver) ProvisionHosting(ctx context.Context, spec ProvisionHostingSpec) error {
	if err := ValidateDomain(spec.Domain); err != nil {
		return err
	}
	if err := ValidateUsername(spec.Username); err != nil {
		return err
	}
	c := d.hostingContainer
	homeDir := "/users/" + spec.Username
	pubDir := homeDir + "/public_html"

	steps := [][]string{
		{"exec", c, "--", "adduser", "--gecos", "", "--disabled-password", "--home", homeDir, spec.Username},
		{"exec", c, "--", "mkdir", "-p", pubDir},
		{"exec", c, "--", "chown", "-R", spec.Username + ":" + spec.Username, homeDir},
		{"exec", c, "--", "chmod", "755", homeDir, pubDir},
	}
	for _, args := range steps {
		if _, err := runCmd(ctx, "", "lxc", args...); err != nil {
			return err
		}
	}
	if _, err := runCmd(ctx, spec.Username+":"+spec.Password+"\n", "lxc", "exec", c, "--", "chpasswd"); err != nil {
		return err
	}
	// Buat database awal user di MariaDB + reload OpenLiteSpeed
	dbName := spec.Username + "_main"
	if err := d.CreateMariaDb(ctx, dbName); err != nil {
		return err
	}
	if err := d.CreateMariaDbUser(ctx, spec.Username, spec.Password, dbName, "ALL PRIVILEGES"); err != nil {
		return err
	}
	_, _ = runCmd(ctx, "", "lxc", "exec", c, "--", "systemctl", "reload", "lsws")
	return nil
}

func (d *LXDDriver) CreateVps(ctx context.Context, spec CreateVpsSpec) (string, error) {
	if err := ValidateContainer(spec.ContainerName); err != nil {
		return "", err
	}
	if err := ValidateUsername(spec.Username); err != nil {
		return "", err
	}
	image, ok := allowedOSImages[spec.OSImage]
	if !ok {
		image = "ubuntu:22.04"
	}

	c := spec.ContainerName
	cmds := [][]string{
		{"launch", image, c},
		{"config", "set", c, "limits.cpu", fmt.Sprintf("%d", spec.VcpuLimit)},
		{"config", "set", c, "limits.memory", fmt.Sprintf("%dGB", spec.RamGbLimit)},
		{"config", "device", "override", c, "root", fmt.Sprintf("size=%dGB", spec.DiskGbLimit)},
		{"config", "device", "add", c, "ssh-nat", "proxy", fmt.Sprintf("listen=tcp:0.0.0.0:%d", spec.NatPort), "connect=tcp:127.0.0.1:22"},
		{"exec", c, "--", "adduser", "--gecos", "", "--disabled-password", spec.Username},
		{"exec", c, "--", "usermod", "-aG", "sudo", spec.Username},
	}
	for _, args := range cmds {
		if _, err := runCmd(ctx, "", "lxc", args...); err != nil {
			return "", err
		}
	}
	if _, err := runCmd(ctx, spec.Username+":"+spec.Password+"\n", "lxc", "exec", c, "--", "chpasswd"); err != nil {
		return "", err
	}
	_, _ = runCmd(ctx, "", "lxc", "exec", c, "--", "sed", "-i", "s/^#*PasswordAuthentication.*/PasswordAuthentication yes/", "/etc/ssh/sshd_config")
	_, _ = runCmd(ctx, "", "lxc", "exec", c, "--", "systemctl", "restart", "ssh")

	ipOut, err := runCmd(ctx, "", "lxc", "list", c, "-c", "4", "--format", "csv")
	if err != nil || ipOut == "" {
		return "10.120.44.0", nil
	}
	return strings.Fields(ipOut)[0], nil
}

func (d *LXDDriver) PowerVps(ctx context.Context, containerName, action string) error {
	if err := ValidateContainer(containerName); err != nil {
		return err
	}
	if action != "start" && action != "stop" && action != "restart" {
		return fmt.Errorf("aksi power tidak valid: %q", action)
	}
	_, err := runCmd(ctx, "", "lxc", action, containerName)
	return err
}

func (d *LXDDriver) ResetVpsPassword(ctx context.Context, containerName, username, password string) error {
	if err := ValidateContainer(containerName); err != nil {
		return err
	}
	if err := ValidateUsername(username); err != nil {
		return err
	}
	_, err := runCmd(ctx, username+":"+password+"\n", "lxc", "exec", containerName, "--", "chpasswd")
	return err
}

func (d *LXDDriver) DeleteVps(ctx context.Context, containerName string) error {
	if err := ValidateContainer(containerName); err != nil {
		return err
	}
	_, err := runCmd(ctx, "", "lxc", "delete", "--force", containerName)
	return err
}

func (d *LXDDriver) RestartService(ctx context.Context, serviceID string) error {
	target, ok := allowedServices[serviceID]
	if !ok {
		return fmt.Errorf("service tidak dikenali: %q", serviceID)
	}
	if target.inHostingContainer {
		_, err := runCmd(ctx, "", "lxc", "exec", d.hostingContainer, "--", "systemctl", "restart", target.unitName)
		return err
	}
	_, err := runCmd(ctx, "", "systemctl", "restart", target.unitName)
	return err
}

func (d *LXDDriver) CreateMariaDb(ctx context.Context, dbName string) error {
	if err := ValidateDbIdent(dbName); err != nil {
		return err
	}
	sql := fmt.Sprintf("CREATE DATABASE IF NOT EXISTS `%s` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;", dbName)
	_, err := runCmd(ctx, "", "lxc", "exec", d.hostingContainer, "--", "mariadb", "-e", sql)
	return err
}

func (d *LXDDriver) DropMariaDb(ctx context.Context, dbName string) error {
	if err := ValidateDbIdent(dbName); err != nil {
		return err
	}
	sql := fmt.Sprintf("DROP DATABASE IF EXISTS `%s`;", dbName)
	_, err := runCmd(ctx, "", "lxc", "exec", d.hostingContainer, "--", "mariadb", "-e", sql)
	return err
}

func (d *LXDDriver) CreateMariaDbUser(ctx context.Context, username, password, dbName, privileges string) error {
	if err := ValidateDbIdent(username); err != nil {
		return err
	}
	if err := ValidateDbIdent(dbName); err != nil {
		return err
	}
	grantClause := "ALL PRIVILEGES"
	if privileges == "READ ONLY" {
		grantClause = "SELECT"
	} else if privileges == "READ & WRITE" {
		grantClause = "SELECT, INSERT, UPDATE, DELETE"
	}
	safePass := strings.ReplaceAll(password, "'", "''")
	sql := fmt.Sprintf(
		"CREATE USER IF NOT EXISTS '%s'@'localhost' IDENTIFIED BY '%s'; GRANT %s ON `%s`.* TO '%s'@'localhost'; FLUSH PRIVILEGES;",
		username, safePass, grantClause, dbName, username,
	)
	_, err := runCmd(ctx, "", "lxc", "exec", d.hostingContainer, "--", "mariadb", "-e", sql)
	return err
}

func (d *LXDDriver) Telemetry(_ context.Context) HostTelemetry {
	return HostTelemetry{
		Hostname:   "ubuntu-server-01",
		OS:         runtime.GOOS + "/" + runtime.GOARCH,
		NumCPU:     runtime.NumCPU(),
		DriverMode: d.Mode(),
	}
}
