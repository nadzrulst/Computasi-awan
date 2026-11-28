"use client";

import { useState } from "react";
import { AlertTriangle, KeyRound, Laptop, LogOut, ShieldCheck, User } from "lucide-react";
import { toast } from "sonner";
import { Badge, Btn, Card, CardHeader, PageHeader } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { ClientProfileData } from "@/types";

export function ProfileContent({ initialProfile }: { initialProfile: ClientProfileData }) {
  const [name, setName] = useState(initialProfile.name);
  const [email, setEmail] = useState(initialProfile.email);
  const [whatsapp, setWhatsapp] = useState(initialProfile.whatsapp);
  const [companyName, setCompanyName] = useState(initialProfile.companyName);
  const [address, setAddress] = useState(initialProfile.address);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(initialProfile.twoFactorEnabled);
  const [waDueReminderEnabled, setWaDueReminderEnabled] = useState(
    initialProfile.waDueReminderEnabled,
  );
  const [mustChangeInitial, setMustChangeInitial] = useState(
    initialProfile.mustChangeInitialPassword,
  );
  const [sessions, setSessions] = useState(initialProfile.sessions);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  function handleSaveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // TODO backend: PATCH /api/client/profile
    toast.success("Profil dan nomor WhatsApp berhasil diperbarui.");
  }

  function handleChangePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!currentPassword || !newPassword) {
      setPasswordError("Kata sandi saat ini dan kata sandi baru wajib diisi.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("Kata sandi baru minimal 8 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Konfirmasi kata sandi tidak cocok.");
      return;
    }
    // TODO backend: POST /api/client/profile/change-password
    setPasswordError("");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setMustChangeInitial(false);
    toast.success("Kata sandi akun Client Area berhasil diperbarui.");
  }

  function handleToggleTwoFactor(enabled: boolean) {
    // TODO backend: PATCH /api/client/profile/2fa
    setTwoFactorEnabled(enabled);
    toast.success(
      enabled ? "Autentikasi 2 langkah (2FA) diaktifkan." : "Autentikasi 2 langkah dimatikan.",
    );
  }

  function handleToggleWaReminder(enabled: boolean) {
    // TODO backend: PATCH /api/client/profile/notifications
    setWaDueReminderEnabled(enabled);
    toast.success(
      enabled
        ? "Pengingat jatuh tempo via WhatsApp diaktifkan."
        : "Pengingat jatuh tempo via WhatsApp dimatikan.",
    );
  }

  function handleRevokeSession(sessionId: string) {
    // TODO backend: DELETE /api/client/profile/sessions/:id
    setSessions((current) => current.filter((item) => item.id !== sessionId));
    toast.success("Sesi perangkat berhasil dikeluarkan.");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profil & Keamanan Akun"
        desc="Kelola data kontak WhatsApp, alamat faktur, dan ganti kata sandi login Client Area CloudNova."
      />

      {mustChangeInitial && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">Segera ganti kata sandi awal dari WhatsApp</p>
            <p className="mt-0.5 text-xs text-amber-800">
              Akun Anda dibuatkan oleh admin CloudNova. Demi keamanan layanan hosting &amp; VPS,
              ganti kata sandi awal di formulir sebelah kanan.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Card>
            <CardHeader
              title="Informasi Pelanggan"
              desc="Nomor WhatsApp digunakan admin untuk pengiriman info akun & pengingat tagihan."
            />
            <form className="space-y-4 p-5" onSubmit={handleSaveProfile}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="prof-name">Nama Lengkap</Label>
                  <Input
                    id="prof-name"
                    onChange={(event) => setName(event.target.value)}
                    required
                    value={name}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prof-wa">Nomor WhatsApp Aktif</Label>
                  <Input
                    id="prof-wa"
                    onChange={(event) => setWhatsapp(event.target.value)}
                    required
                    type="tel"
                    value={whatsapp}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="prof-email">Email Login</Label>
                  <Input
                    id="prof-email"
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    type="email"
                    value={email}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prof-company">Nama Usaha / Instansi (Opsional)</Label>
                  <Input
                    id="prof-company"
                    onChange={(event) => setCompanyName(event.target.value)}
                    value={companyName}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prof-address">Alamat Penagihan (Faktur)</Label>
                <Textarea
                  id="prof-address"
                  onChange={(event) => setAddress(event.target.value)}
                  rows={2}
                  value={address}
                />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div>
                  <p className="text-xs font-semibold text-slate-800">
                    Pengingat Jatuh Tempo via WhatsApp
                  </p>
                  <p className="text-xs text-slate-500">
                    Terima pesan H-3 sebelum masa aktif hosting atau VPS berakhir.
                  </p>
                </div>
                <Switch
                  aria-label="Aktifkan pengingat jatuh tempo WhatsApp"
                  checked={waDueReminderEnabled}
                  onCheckedChange={handleToggleWaReminder}
                />
              </div>

              <div className="flex justify-end">
                <Btn type="submit">
                  <User aria-hidden="true" className="h-4 w-4" />
                  Simpan Profil
                </Btn>
              </div>
            </form>
          </Card>

          <Card>
            <CardHeader
              title="Sesi Login Aktif"
              desc="Keluar dari perangkat yang tidak Anda kenali."
            />
            <ul className="divide-y divide-slate-100">
              {sessions.map((session) => (
                <li
                  key={session.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm"
                >
                  <div className="flex items-start gap-3">
                    <Laptop aria-hidden="true" className="mt-0.5 h-4 w-4 text-slate-400" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-slate-800">{session.device}</p>
                        {session.isCurrent && <Badge status="Aktif">Perangkat ini</Badge>}
                      </div>
                      <p className="mt-0.5 font-mono text-xs text-slate-500">
                        {session.ipAddress} · {session.location} · {session.lastActive}
                      </p>
                    </div>
                  </div>
                  {!session.isCurrent && (
                    <Button
                      onClick={() => handleRevokeSession(session.id)}
                      size="sm"
                      type="button"
                      variant="outline"
                    >
                      <LogOut aria-hidden="true" />
                      Keluar
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <Card>
            <CardHeader
              title="Ganti Kata Sandi"
              desc="Gunakan kombinasi huruf besar, kecil, angka, dan simbol (min. 8 karakter)."
            />
            <form className="space-y-4 p-5" onSubmit={handleChangePassword}>
              <div className="space-y-1.5">
                <Label htmlFor="pass-current">Kata Sandi Saat Ini</Label>
                <Input
                  id="pass-current"
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  type="password"
                  value={currentPassword}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pass-new">Kata Sandi Baru</Label>
                <Input
                  id="pass-new"
                  onChange={(event) => setNewPassword(event.target.value)}
                  type="password"
                  value={newPassword}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pass-confirm">Konfirmasi Kata Sandi Baru</Label>
                <Input
                  id="pass-confirm"
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  type="password"
                  value={confirmPassword}
                />
              </div>

              {passwordError && <p className="text-xs font-medium text-red-600">{passwordError}</p>}

              <Btn className="w-full justify-center" type="submit">
                <KeyRound aria-hidden="true" className="h-4 w-4" />
                Perbarui Kata Sandi
              </Btn>
            </form>
          </Card>

          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <ShieldCheck aria-hidden="true" className="mt-0.5 h-5 w-5 text-emerald-600" />
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Autentikasi 2 Langkah (2FA)
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Tambahkan kode OTP aplikasi Authenticator saat masuk ke Client Area.
                  </p>
                </div>
              </div>
              <Switch
                aria-label="Aktifkan 2FA"
                checked={twoFactorEnabled}
                onCheckedChange={handleToggleTwoFactor}
              />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
