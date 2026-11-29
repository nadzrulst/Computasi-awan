# CloudNova Backend Go API

Backend ringan tanpa dependensi eksternal (100% Go 1.22+ standard library) untuk mengendalikan **Ubuntu Live Server (LXD + OpenLiteSpeed + MariaDB + Pure-FTPd + PowerDNS + Cloudflare NAT)** sesuai [docs/API_CONTRACT.md](../docs/API_CONTRACT.md).

## Jalankan Lokal (Mode `dryrun`)

```bash
cd backend
cp .env.example .env
go run ./cmd/server
```

## Jalankan Unit Test

```bash
cd backend
go test -v ./...
```

## Build & Deploy ke Ubuntu Live Server (Mode `lxd`)

Di Ubuntu Live Server (atau cross-compile dari Windows):

```bash
# Build langsung di Ubuntu Server
go build -o cloudnova-api ./cmd/server

# Atau cross-compile dari Windows (PowerShell):
# $env:GOOS="linux"; $env:GOARCH="amd64"; go build -o cloudnova-api ./cmd/server
```

Set `CLOUDNOVA_DRIVER=lxd` dan `JWT_SECRET` yang kuat di `.env`, lalu ikuti langkah `systemd` di [docs/SERVER_SETUP.md](../docs/SERVER_SETUP.md).
