// Wrapper fetch ke backend Go.
// Semua halaman lewat sini — base URL dari .env.local

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api";

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const res = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export function getApiErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof TypeError) {
    return `Tidak dapat terhubung ke backend (${API_URL}). Pastikan server Go aktif.`;
  }
  return err instanceof Error && err.message ? err.message : fallback;
}
