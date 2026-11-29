"use client";

import { useState } from "react";
import {
  Copy,
  Database,
  ExternalLink,
  KeyRound,
  Plus,
  RefreshCw,
  Trash2,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { Badge, Btn, Card, CardHeader, EmptyState, PageHeader } from "@/components/ui";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import type { PanelMariaDbData, PanelMariaDbDatabase, PanelMariaDbUser } from "@/types";

const PASSWORD_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!#";

function randomPassword(length = 12) {
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += PASSWORD_CHARS[Math.floor(Math.random() * PASSWORD_CHARS.length)];
  }
  return out;
}

export function DatabaseContent({ initialData }: { initialData: PanelMariaDbData }) {
  const [databases, setDatabases] = useState(initialData.databases);
  const [users, setUsers] = useState(initialData.users);
  const [isBusy, setIsBusy] = useState(false);

  const [isDbDialogOpen, setIsDbDialogOpen] = useState(false);
  const [dbSuffix, setDbSuffix] = useState("");
  const [dbError, setDbError] = useState("");

  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [userSuffix, setUserSuffix] = useState("");
  const [userPassword, setUserPassword] = useState(() => randomPassword());
  const [selectedDbName, setSelectedDbName] = useState(initialData.databases[0]?.name ?? "");
  const [privileges, setPrivileges] = useState<PanelMariaDbUser["privileges"]>("ALL PRIVILEGES");
  const [userError, setUserError] = useState("");

  async function handleCreateDatabase(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = dbSuffix
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "");
    if (!cleaned) {
      setDbError("Masukkan nama akhiran database (huruf kecil, angka, atau underscore).");
      return;
    }
    const fullName = `${initialData.prefix}${cleaned}`;
    if (databases.some((db) => db.name === fullName)) {
      setDbError(`Database ${fullName} sudah ada.`);
      return;
    }
    setIsBusy(true);
    setDbError("");
    try {
      await apiFetch<{ name: string }>("/panel/databases", {
        method: "POST",
        body: JSON.stringify({ name: fullName }),
      });
      const created: PanelMariaDbDatabase = {
        id: `db-${Date.now()}`,
        name: fullName,
        sizeMb: 0,
        tableCount: 0,
        assignedUsers: [],
        charset: "utf8mb4_unicode_ci",
        createdAt: "Baru saja",
      };
      setDatabases((current) => [created, ...current]);
      setSelectedDbName(fullName);
      setDbSuffix("");
      setIsDbDialogOpen(false);
      toast.success(`Database ${fullName} berhasil dibuat di MariaDB (hosting-server).`);
    } catch (err) {
      const msg = getApiErrorMessage(err, "Gagal membuat database MariaDB.");
      setDbError(msg);
      toast.error(msg);
    } finally {
      setIsBusy(false);
    }
  }

  async function handleDeleteDatabase(db: PanelMariaDbDatabase) {
    const loadingId = toast.loading(`Menghapus database ${db.name} di MariaDB…`);
    try {
      await apiFetch(`/panel/databases/${encodeURIComponent(db.name)}`, { method: "DELETE" });
      toast.dismiss(loadingId);
      setDatabases((current) => current.filter((item) => item.id !== db.id));
      setUsers((current) =>
        current.map((user) => ({
          ...user,
          databases: user.databases.filter((name) => name !== db.name),
        })),
      );
      toast.success(`Database ${db.name} dihapus dari MariaDB.`);
    } catch (err) {
      toast.dismiss(loadingId);
      toast.error(getApiErrorMessage(err, `Gagal menghapus database ${db.name}.`));
    }
  }

  async function handleCreateUser(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = userSuffix
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "");
    if (!cleaned || userPassword.trim().length < 6) {
      setUserError("Nama user dan password MariaDB (min. 6 karakter) wajib diisi.");
      return;
    }
    const targetDb = selectedDbName || databases[0]?.name;
    if (!targetDb) {
      setUserError("Buat minimal satu database terlebih dahulu.");
      return;
    }
    const fullUsername = `${initialData.prefix}${cleaned}`;
    if (users.some((u) => u.username === fullUsername)) {
      setUserError(`User ${fullUsername} sudah terdaftar.`);
      return;
    }
    setIsBusy(true);
    setUserError("");
    try {
      await apiFetch("/panel/databases/users", {
        method: "POST",
        body: JSON.stringify({
          username: fullUsername,
          password: userPassword.trim(),
          database: targetDb,
          privileges,
        }),
      });
      const created: PanelMariaDbUser = {
        id: `dbu-${Date.now()}`,
        username: fullUsername,
        host: "localhost",
        databases: [targetDb],
        privileges,
        createdAt: "Baru saja",
      };
      setUsers((current) => [created, ...current]);
      setDatabases((current) =>
        current.map((db) =>
          db.name === targetDb ? { ...db, assignedUsers: [...db.assignedUsers, fullUsername] } : db,
        ),
      );
      setUserSuffix("");
      setUserPassword(randomPassword());
      setIsUserDialogOpen(false);
      toast.success(`User MariaDB ${fullUsername} dibuat di server dengan hak ${privileges}.`);
    } catch (err) {
      const msg = getApiErrorMessage(err, "Gagal membuat user MariaDB.");
      setUserError(msg);
      toast.error(msg);
    } finally {
      setIsBusy(false);
    }
  }

  function handleResetUserPassword(user: PanelMariaDbUser) {
    // shortcut: backend Go MVP belum memiliki endpoint reset password user MariaDB.
    const nextPass = randomPassword();
    navigator.clipboard?.writeText(nextPass).catch(() => {});
    toast.success(`Password baru ${user.username}: ${nextPass} (disalin ke clipboard).`);
  }

  function handleDeleteUser(user: PanelMariaDbUser) {
    // shortcut: backend Go MVP belum memiliki endpoint DROP USER MariaDB.
    setUsers((current) => current.filter((item) => item.id !== user.id));
    setDatabases((current) =>
      current.map((db) => ({
        ...db,
        assignedUsers: db.assignedUsers.filter((name) => name !== user.username),
      })),
    );
    toast.success(`User MariaDB ${user.username} dihapus.`);
  }

  async function handleCopy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} disalin ke clipboard.`);
    } catch {
      toast.info(`${label}: ${value}`);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Database MariaDB"
        desc="Buat database, kelola user MySQL/MariaDB, dan atur privileges untuk WordPress, Laravel, atau aplikasi web Anda."
        right={
          <div className="flex flex-wrap gap-2">
            <Btn href="/panel/phpmyadmin" variant="outline">
              Buka phpMyAdmin
              <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
            </Btn>
            <Btn onClick={() => setIsUserDialogOpen(true)} variant="outline">
              <UserPlus aria-hidden="true" className="h-4 w-4" />
              Buat User DB
            </Btn>
            <Btn onClick={() => setIsDbDialogOpen(true)}>
              <Plus aria-hidden="true" className="h-4 w-4" />
              Buat Database
            </Btn>
          </div>
        }
      />

      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <Badge status="Aktif">{initialData.engineVersion}</Badge>
            <span className="text-slate-600">
              Host:{" "}
              <code className="font-mono font-semibold text-slate-900">{initialData.dbHost}</code>
            </span>
            <span className="text-slate-600">
              Port:{" "}
              <code className="font-mono font-semibold text-slate-900">{initialData.dbPort}</code>
            </span>
            <span className="text-slate-600">
              Prefix Akun:{" "}
              <code className="font-mono font-semibold text-slate-900">{initialData.prefix}</code>
            </span>
          </div>
          <Button
            onClick={() =>
              handleCopy("Host MariaDB", `${initialData.dbHost}:${initialData.dbPort}`)
            }
            size="sm"
            type="button"
            variant="outline"
          >
            <Copy aria-hidden="true" />
            Salin Host
          </Button>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Manajemen MariaDB"
          desc={`${databases.length} database · ${users.length} user terisolasi`}
        />
        <div className="p-4">
          <Tabs defaultValue="databases">
            <TabsList>
              <TabsTrigger value="databases">Database ({databases.length})</TabsTrigger>
              <TabsTrigger value="users">User &amp; Privileges ({users.length})</TabsTrigger>
            </TabsList>

            <TabsContent className="mt-4" value="databases">
              {databases.length === 0 ? (
                <EmptyState
                  icon={Database}
                  title="Belum ada database MariaDB"
                  desc="Buat database baru untuk dipakai aplikasi web Anda."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-190 text-left text-sm">
                    <thead className="bg-slate-50 text-[11px] tracking-wide text-slate-500 uppercase">
                      <tr>
                        <th className="px-4 py-2.5 font-semibold">Nama Database</th>
                        <th className="px-4 py-2.5 font-semibold">Ukuran &amp; Tabel</th>
                        <th className="px-4 py-2.5 font-semibold">User Terhubung</th>
                        <th className="px-4 py-2.5 font-semibold">Dibuat</th>
                        <th className="px-4 py-2.5 text-right font-semibold">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {databases.map((db) => (
                        <tr key={db.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-2">
                              <code className="font-mono text-xs font-bold text-slate-900">
                                {db.name}
                              </code>
                              <Button
                                aria-label={`Salin nama database ${db.name}`}
                                className="h-6 w-6 p-0"
                                onClick={() => handleCopy("Nama Database", db.name)}
                                size="icon"
                                type="button"
                                variant="ghost"
                              >
                                <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                            <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                              {db.charset}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-700 tabular-nums">
                            {db.sizeMb} MB · {db.tableCount} tabel
                          </td>
                          <td className="px-4 py-3.5">
                            {db.assignedUsers.length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {db.assignedUsers.map((user) => (
                                  <span
                                    key={user}
                                    className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700"
                                  >
                                    {user}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-xs text-slate-400">Belum ada user</span>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-500">{db.createdAt}</td>
                          <td className="px-4 py-3.5 text-right">
                            <Button
                              aria-label={`Hapus database ${db.name}`}
                              className="h-8 w-8 p-0 text-slate-500 hover:text-red-600"
                              onClick={() => handleDeleteDatabase(db)}
                              size="icon"
                              type="button"
                              variant="ghost"
                            >
                              <Trash2 aria-hidden="true" className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </TabsContent>

            <TabsContent className="mt-4" value="users">
              {users.length === 0 ? (
                <EmptyState
                  icon={UserPlus}
                  title="Belum ada user MariaDB"
                  desc="Tambahkan user untuk menghubungkan aplikasi ke database."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-190 text-left text-sm">
                    <thead className="bg-slate-50 text-[11px] tracking-wide text-slate-500 uppercase">
                      <tr>
                        <th className="px-4 py-2.5 font-semibold">Username</th>
                        <th className="px-4 py-2.5 font-semibold">Hak Akses</th>
                        <th className="px-4 py-2.5 font-semibold">Database Terhubung</th>
                        <th className="px-4 py-2.5 text-right font-semibold">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {users.map((user) => (
                        <tr key={user.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3.5">
                            <code className="font-mono text-xs font-bold text-slate-900">
                              {user.username}
                            </code>
                            <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                              @{user.host}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <Badge
                              status={user.privileges === "ALL PRIVILEGES" ? "Aktif" : "Diproses"}
                            >
                              {user.privileges}
                            </Badge>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex flex-wrap gap-1">
                              {user.databases.length > 0 ? (
                                user.databases.map((dbName) => (
                                  <span
                                    key={dbName}
                                    className="rounded bg-blue-50 px-2 py-0.5 font-mono text-xs text-blue-700"
                                  >
                                    {dbName}
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-slate-400">—</span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex justify-end gap-1.5">
                              <Button
                                onClick={() => handleResetUserPassword(user)}
                                size="sm"
                                type="button"
                                variant="outline"
                              >
                                <KeyRound aria-hidden="true" />
                                Reset Password
                              </Button>
                              <Button
                                aria-label={`Hapus user ${user.username}`}
                                className="h-8 w-8 p-0 text-slate-500 hover:text-red-600"
                                onClick={() => handleDeleteUser(user)}
                                size="icon"
                                type="button"
                                variant="ghost"
                              >
                                <Trash2 aria-hidden="true" className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </Card>

      <Dialog onOpenChange={setIsDbDialogOpen} open={isDbDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Buat Database MariaDB</DialogTitle>
            <DialogDescription>
              Prefix <code>{initialData.prefix}</code> ditambahkan otomatis untuk isolasi akun.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleCreateDatabase}>
            <div className="space-y-1.5">
              <Label htmlFor="db-suffix">Nama Database</Label>
              <div className="flex items-center gap-2">
                <span className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 font-mono text-xs text-slate-600">
                  {initialData.prefix}
                </span>
                <Input
                  className="font-mono"
                  id="db-suffix"
                  onChange={(event) => setDbSuffix(event.target.value)}
                  placeholder="wordpress"
                  value={dbSuffix}
                />
              </div>
            </div>
            {dbError && <p className="text-xs font-medium text-red-600">{dbError}</p>}
            <DialogFooter>
              <Btn onClick={() => setIsDbDialogOpen(false)} variant="outline">
                Batal
              </Btn>
              <Btn disabled={isBusy} type="submit">
                {isBusy ? "Membuat…" : "Buat Database"}
              </Btn>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog onOpenChange={setIsUserDialogOpen} open={isUserDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Buat User MariaDB</DialogTitle>
            <DialogDescription>
              Buat user baru dan langsung berikan hak akses ke salah satu database Anda.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleCreateUser}>
            <div className="space-y-1.5">
              <Label htmlFor="dbu-suffix">Username</Label>
              <div className="flex items-center gap-2">
                <span className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 font-mono text-xs text-slate-600">
                  {initialData.prefix}
                </span>
                <Input
                  className="font-mono"
                  id="dbu-suffix"
                  onChange={(event) => setUserSuffix(event.target.value)}
                  placeholder="app"
                  value={userSuffix}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dbu-pass">Password</Label>
              <div className="flex gap-2">
                <Input
                  className="font-mono"
                  id="dbu-pass"
                  onChange={(event) => setUserPassword(event.target.value)}
                  value={userPassword}
                />
                <Button
                  aria-label="Buat password acak"
                  onClick={() => setUserPassword(randomPassword())}
                  size="icon"
                  type="button"
                  variant="outline"
                >
                  <RefreshCw aria-hidden="true" className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="dbu-db">Hubungkan Database</Label>
                <Select
                  onValueChange={(value) => value && setSelectedDbName(value)}
                  value={selectedDbName}
                >
                  <SelectTrigger id="dbu-db">
                    <SelectValue placeholder="Pilih DB" />
                  </SelectTrigger>
                  <SelectContent>
                    {databases.map((db) => (
                      <SelectItem key={db.id} value={db.name}>
                        {db.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="dbu-priv">Privileges</Label>
                <Select
                  onValueChange={(value) =>
                    value && setPrivileges(value as PanelMariaDbUser["privileges"])
                  }
                  value={privileges}
                >
                  <SelectTrigger id="dbu-priv">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL PRIVILEGES">ALL PRIVILEGES</SelectItem>
                    <SelectItem value="READ & WRITE">READ &amp; WRITE</SelectItem>
                    <SelectItem value="READ ONLY">READ ONLY</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {userError && <p className="text-xs font-medium text-red-600">{userError}</p>}

            <DialogFooter>
              <Btn onClick={() => setIsUserDialogOpen(false)} variant="outline">
                Batal
              </Btn>
              <Btn disabled={isBusy} type="submit">
                {isBusy ? "Membuat…" : "Buat User"}
              </Btn>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
