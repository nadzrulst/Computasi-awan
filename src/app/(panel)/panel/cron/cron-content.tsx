"use client";

import { useState } from "react";
import { Clock, Play, Plus, Trash2 } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import type { PanelCronJob } from "@/types";

const SCHEDULE_PRESETS = [
  { value: "* * * * *", label: "Setiap menit (* * * * *)" },
  { value: "*/5 * * * *", label: "Setiap 5 menit (*/5 * * * *)" },
  { value: "0 * * * *", label: "Setiap jam (0 * * * *)" },
  { value: "0 2 * * *", label: "Setiap hari pukul 02:00 (0 2 * * *)" },
  { value: "0 3 * * 0", label: "Setiap Minggu pukul 03:00 (0 3 * * 0)" },
  { value: "custom", label: "Kustom ekspresi cron" },
] as const;

const COMMAND_SNIPPETS = [
  {
    label: "Laravel Schedule",
    command: "/usr/bin/php /users/cn_369522/public_html/artisan schedule:run >> /dev/null 2>&1",
  },
  {
    label: "WordPress Cron",
    command: "/usr/bin/php /users/cn_369522/public_html/wp-cron.php --quiet",
  },
] as const;

export function CronContent({ initialJobs }: { initialJobs: PanelCronJob[] }) {
  const [jobs, setJobs] = useState(initialJobs);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [preset, setPreset] = useState<string>("*/5 * * * *");
  const [customSchedule, setCustomSchedule] = useState("*/5 * * * *");
  const [command, setCommand] = useState("");
  const [error, setError] = useState("");

  function handlePresetChange(value: string) {
    setPreset(value);
    if (value !== "custom") {
      setCustomSchedule(value);
    }
  }

  function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const expr = customSchedule.trim();
    if (!expr || !command.trim()) {
      setError("Ekspresi cron dan perintah wajib diisi.");
      return;
    }
    // TODO backend: POST /api/panel/cron
    const presetMeta = SCHEDULE_PRESETS.find((item) => item.value === expr);
    const created: PanelCronJob = {
      id: `cron-${Date.now()}`,
      schedule: expr,
      scheduleLabel: presetMeta ? presetMeta.label.split(" (")[0] : "Jadwal kustom",
      command: command.trim(),
      isActive: true,
      lastRunAt: "Belum pernah dijalankan",
      lastStatus: "Menunggu",
    };
    setJobs((current) => [created, ...current]);
    setCommand("");
    setError("");
    setIsAddOpen(false);
    toast.success("Cron job baru berhasil ditambahkan.");
  }

  function handleToggle(jobId: string) {
    // TODO backend: PATCH /api/panel/cron/:id
    setJobs((current) =>
      current.map((job) => (job.id === jobId ? { ...job, isActive: !job.isActive } : job)),
    );
    toast.success("Status cron job diperbarui.");
  }

  function handleRunNow(job: PanelCronJob) {
    // TODO backend: POST /api/panel/cron/:id/run
    setJobs((current) =>
      current.map((item) =>
        item.id === job.id ? { ...item, lastRunAt: "Baru saja", lastStatus: "Berhasil" } : item,
      ),
    );
    toast.success("Cron job berhasil dijalankan secara manual.");
  }

  function handleDelete(jobId: string) {
    // TODO backend: DELETE /api/panel/cron/:id
    setJobs((current) => current.filter((item) => item.id !== jobId));
    toast.success("Cron job dihapus.");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cron Jobs"
        desc="Jadwalkan skrip PHP, Laravel Scheduler, atau WordPress Cron secara otomatis di container hosting-server."
        right={
          <Btn onClick={() => setIsAddOpen(true)}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Tambah Cron Job
          </Btn>
        }
      />

      <Card>
        <CardHeader
          title="Daftar Tugas Terjadwal"
          desc={`${jobs.filter((j) => j.isActive).length} aktif dari ${jobs.length} cron job`}
        />
        {jobs.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="Belum ada cron job"
            desc="Tambahkan jadwal cron untuk menjalankan tugas otomatis website Anda."
            action={
              <Btn onClick={() => setIsAddOpen(true)}>
                <Plus aria-hidden="true" className="h-4 w-4" />
                Buat Cron Job Pertama
              </Btn>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3 font-semibold">Jadwal</th>
                  <th className="px-5 py-3 font-semibold">Perintah</th>
                  <th className="px-5 py-3 font-semibold">Eksekusi Terakhir</th>
                  <th className="px-5 py-3 font-semibold">Aktif</th>
                  <th className="px-5 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-900">
                        {job.schedule}
                      </code>
                      <p className="mt-1 text-xs text-slate-500">{job.scheduleLabel}</p>
                    </td>
                    <td className="max-w-md px-5 py-3.5">
                      <code className="block font-mono text-xs break-all text-slate-800">
                        {job.command}
                      </code>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <Badge status={job.lastStatus} />
                      <p className="mt-1 text-xs text-slate-400">{job.lastRunAt}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Switch
                        aria-label={`Aktifkan cron ${job.schedule}`}
                        checked={job.isActive}
                        onCheckedChange={() => handleToggle(job.id)}
                      />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1.5">
                        <Button
                          onClick={() => handleRunNow(job)}
                          size="sm"
                          type="button"
                          variant="outline"
                        >
                          <Play aria-hidden="true" />
                          Jalankan
                        </Button>
                        <Button
                          aria-label="Hapus cron job"
                          className="h-8 w-8 p-0 text-slate-500 hover:text-red-600"
                          onClick={() => handleDelete(job.id)}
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
      </Card>

      <Dialog onOpenChange={setIsAddOpen} open={isAddOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Tambah Cron Job Baru</DialogTitle>
            <DialogDescription>
              Pilih preset waktu atau ketik ekspresi cron 5-kolom (menit jam hari bulan hari-pekan).
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleCreate}>
            <div className="space-y-1.5">
              <Label htmlFor="cron-preset">Preset Jadwal</Label>
              <Select onValueChange={(value) => value && handlePresetChange(value)} value={preset}>
                <SelectTrigger id="cron-preset">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SCHEDULE_PRESETS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cron-expr">Ekspresi Cron</Label>
              <Input
                className="font-mono"
                id="cron-expr"
                onChange={(event) => setCustomSchedule(event.target.value)}
                placeholder="*/5 * * * *"
                value={customSchedule}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label htmlFor="cron-cmd">Perintah</Label>
                <div className="flex gap-1.5">
                  {COMMAND_SNIPPETS.map((snippet) => (
                    <button
                      key={snippet.label}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:border-blue-300 hover:text-blue-700"
                      onClick={() => setCommand(snippet.command)}
                      type="button"
                    >
                      + {snippet.label}
                    </button>
                  ))}
                </div>
              </div>
              <Input
                className="font-mono text-xs"
                id="cron-cmd"
                onChange={(event) => setCommand(event.target.value)}
                placeholder="/usr/bin/php /users/cn_369522/public_html/artisan schedule:run"
                value={command}
              />
            </div>

            {error && <p className="text-xs font-medium text-red-600">{error}</p>}

            <DialogFooter>
              <Btn onClick={() => setIsAddOpen(false)} variant="outline">
                Batal
              </Btn>
              <Btn type="submit">Simpan Cron Job</Btn>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
