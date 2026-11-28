"use client";

import { useEffect, useState } from "react";
import { CircleCheck } from "lucide-react";

export function HostingPackageSaveToast({ message }: { message: string }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!message) {
      setIsVisible(false);
      return;
    }

    setIsVisible(true);
    const timeoutId = window.setTimeout(() => setIsVisible(false), 3000);
    return () => window.clearTimeout(timeoutId);
  }, [message]);

  if (!message || !isVisible) return null;

  return (
    <div
      aria-live="polite"
      className="fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg sm:right-6 sm:bottom-6"
      role="status"
    >
      <CircleCheck aria-hidden="true" className="h-4 w-4 text-emerald-400" />
      {message}
    </div>
  );
}
