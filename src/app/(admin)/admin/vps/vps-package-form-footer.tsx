import { Save } from "lucide-react";
import { Btn } from "@/components/ui";
import { DialogFooter } from "@/components/ui/dialog";

export function VpsPackageFormFooter({
  isFormReady,
  onCancel,
  isEditing,
  activeVpsCount,
}: {
  isFormReady: boolean;
  onCancel: () => void;
  isEditing: boolean;
  activeVpsCount: number;
}) {
  return (
    <DialogFooter className="mx-0 mb-0 shrink-0 items-center justify-between gap-3 rounded-none border-t border-slate-200 bg-white px-6 py-4 sm:flex-row sm:justify-between">
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
        Terhubung dengan{" "}
        <strong className="font-semibold text-slate-700">
          {activeVpsCount} VPS pelanggan aktif
        </strong>
        {!isFormReady && <span className="text-amber-700">Lengkapi kolom wajib.</span>}
      </div>
      <div className="flex justify-end gap-2">
        <Btn onClick={onCancel} variant="outline">
          Batal
        </Btn>
        <Btn
          className="disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!isFormReady}
          type="submit"
        >
          <Save aria-hidden="true" className="h-4 w-4" />
          {isEditing ? "Simpan Perubahan" : "Simpan Paket Baru"}
        </Btn>
      </div>
    </DialogFooter>
  );
}
