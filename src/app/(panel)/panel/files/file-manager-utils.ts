import type { FileEntry, FileEntryKind } from "@/types";

export const HOME_ROOT_PATH = "/users/cn_369522";
export const DEFAULT_CURRENT_PATH = "/users/cn_369522/public_html";

export const INITIAL_FILE_ENTRIES: FileEntry[] = [
  // Root children inside /users/cn_369522
  {
    id: "dir-public_html",
    name: "public_html",
    path: "/users/cn_369522/public_html",
    parentPath: "/users/cn_369522",
    kind: "folder",
    isDir: true,
    size: "—",
    modifiedAt: "24 Nov 2026",
    permissions: "0755",
  },
  {
    id: "dir-backups",
    name: "backups",
    path: "/users/cn_369522/backups",
    parentPath: "/users/cn_369522",
    kind: "folder",
    isDir: true,
    size: "—",
    modifiedAt: "24 Nov 2026",
    permissions: "0750",
  },
  {
    id: "dir-logs",
    name: "logs",
    path: "/users/cn_369522/logs",
    parentPath: "/users/cn_369522",
    kind: "folder",
    isDir: true,
    size: "—",
    modifiedAt: "24 Nov 2026",
    permissions: "0755",
  },
  {
    id: "dir-ssl",
    name: "ssl",
    path: "/users/cn_369522/ssl",
    parentPath: "/users/cn_369522",
    kind: "folder",
    isDir: true,
    size: "—",
    modifiedAt: "20 Nov 2026",
    permissions: "0700",
  },

  // Children inside /users/cn_369522/public_html
  {
    id: "dir-assets",
    name: "assets",
    path: "/users/cn_369522/public_html/assets",
    parentPath: "/users/cn_369522/public_html",
    kind: "folder",
    isDir: true,
    size: "—",
    modifiedAt: "22 Nov 2026",
    permissions: "0755",
  },
  {
    id: "dir-css",
    name: "css",
    path: "/users/cn_369522/public_html/css",
    parentPath: "/users/cn_369522/public_html",
    kind: "folder",
    isDir: true,
    size: "—",
    modifiedAt: "20 Nov 2026",
    permissions: "0755",
  },
  {
    id: "dir-js",
    name: "js",
    path: "/users/cn_369522/public_html/js",
    parentPath: "/users/cn_369522/public_html",
    kind: "folder",
    isDir: true,
    size: "—",
    modifiedAt: "19 Nov 2026",
    permissions: "0755",
  },
  {
    id: "dir-uploads",
    name: "uploads",
    path: "/users/cn_369522/public_html/uploads",
    parentPath: "/users/cn_369522/public_html",
    kind: "folder",
    isDir: true,
    size: "—",
    modifiedAt: "17 Nov 2026",
    permissions: "0755",
  },
  {
    id: "file-index-php",
    name: "index.php",
    path: "/users/cn_369522/public_html/index.php",
    parentPath: "/users/cn_369522/public_html",
    kind: "php",
    isDir: false,
    size: "14,2 KB",
    modifiedAt: "24 Nov 2026",
    permissions: "0644",
    badge: "PHP 8.3",
    content: `<?php
declare(strict_types=1);

define('APP_ENV', 'production');
define('BASE_PATH', __DIR__);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/vendor/autoload.php';

$app = new Core\\Application();
$app->bootstrap()->run();
/* Akhir dari index.php */`,
  },
  {
    id: "file-htaccess",
    name: ".htaccess",
    path: "/users/cn_369522/public_html/.htaccess",
    parentPath: "/users/cn_369522/public_html",
    kind: "config",
    isDir: false,
    size: "1,8 KB",
    modifiedAt: "18 Nov 2026",
    permissions: "0644",
    badge: "Apache",
    content: `RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^ index.php [L]`,
  },
  {
    id: "file-config-php",
    name: "config.php",
    path: "/users/cn_369522/public_html/config.php",
    parentPath: "/users/cn_369522/public_html",
    kind: "config",
    isDir: false,
    size: "3,4 KB",
    modifiedAt: "15 Nov 2026",
    permissions: "0600",
    badge: "PHP 8.3",
    content: `<?php
return [
  'db_host' => '127.0.0.1',
  'db_name' => 'cn_369522_app',
  'db_user' => 'cn_369522_admin',
  'charset' => 'utf8mb4',
];`,
  },
  {
    id: "file-site-assets-zip",
    name: "site-assets.zip",
    path: "/users/cn_369522/public_html/site-assets.zip",
    parentPath: "/users/cn_369522/public_html",
    kind: "archive",
    isDir: false,
    size: "24,6 MB",
    modifiedAt: "10 Nov 2026",
    permissions: "0644",
    badge: "ZIP",
  },

  // Subfolder samples
  {
    id: "file-app-css",
    name: "app.css",
    path: "/users/cn_369522/public_html/css/app.css",
    parentPath: "/users/cn_369522/public_html/css",
    kind: "text",
    isDir: false,
    size: "4,1 KB",
    modifiedAt: "20 Nov 2026",
    permissions: "0644",
    badge: "CSS",
    content: `:root {
  --brand: #2563eb;
  --surface: #f8fafc;
}
body {
  font-family: system-ui, sans-serif;
  background: var(--surface);
}`,
  },
  {
    id: "file-main-js",
    name: "main.js",
    path: "/users/cn_369522/public_html/js/main.js",
    parentPath: "/users/cn_369522/public_html/js",
    kind: "text",
    isDir: false,
    size: "2,9 KB",
    modifiedAt: "19 Nov 2026",
    permissions: "0644",
    badge: "JS",
    content: `document.addEventListener("DOMContentLoaded", () => {
  console.info("CloudNova siap.");
});`,
  },
  {
    id: "file-error-log",
    name: "error.log",
    path: "/users/cn_369522/logs/error.log",
    parentPath: "/users/cn_369522/logs",
    kind: "text",
    isDir: false,
    size: "820 B",
    modifiedAt: "24 Nov 2026",
    permissions: "0644",
    badge: "LOG",
    content: `[2026-11-24 09:12:04] [INFO] OpenLiteSpeed worker started
[2026-11-24 14:30:11] [INFO] SSL certificate verified for mygram.my.id`,
  },
];

function digitToRwx(digit: string): string {
  const n = Number.parseInt(digit, 10);
  if (Number.isNaN(n) || n < 0 || n > 7) return "---";
  return `${n & 4 ? "r" : "-"}${n & 2 ? "w" : "-"}${n & 1 ? "x" : "-"}`;
}

export function formatPermissionsSymbolic(octal: string): string {
  const clean = octal.trim().replace(/^0/, "");
  if (clean.length !== 3) return "---------";
  return `${digitToRwx(clean[0])}${digitToRwx(clean[1])}${digitToRwx(clean[2])}`;
}

export function inferFileKind(name: string, isDir: boolean): FileEntryKind {
  if (isDir) return "folder";
  const lower = name.toLowerCase();
  if (lower.endsWith(".php")) return "php";
  if (lower === ".htaccess" || lower.endsWith(".env") || lower.endsWith(".conf")) return "config";
  if (lower.endsWith(".zip") || lower.endsWith(".tar.gz") || lower.endsWith(".gz")) {
    return "archive";
  }
  return "text";
}

export function inferFileBadge(name: string): string {
  const lower = name.toLowerCase();
  if (lower.endsWith(".php")) return "PHP 8.3";
  if (lower.endsWith(".css")) return "CSS";
  if (lower.endsWith(".js") || lower.endsWith(".ts")) return "JS";
  if (lower.endsWith(".json")) return "JSON";
  if (lower.endsWith(".html")) return "HTML";
  if (lower.endsWith(".zip") || lower.endsWith(".tar.gz")) return "ZIP";
  if (lower === ".htaccess") return "Apache";
  return "Teks";
}
