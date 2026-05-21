import { clearAuthToken, getAuthToken } from "@/lib/auth-storage";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") ?? "http://127.0.0.1:8000/api/v1";

export interface ApiRequestOptions extends RequestInit {
  authToken?: string | null;
  skipAuth?: boolean;
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { authToken, skipAuth, headers, ...rest } = options;
  const token = skipAuth ? null : (authToken ?? getAuthToken());

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers ?? {}),
    },
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (typeof body?.message === "string") {
        message = body.message;
      } else if (body?.errors && typeof body.errors === "object") {
        const firstError = Object.values(body.errors)[0];
        if (Array.isArray(firstError) && firstError[0]) {
          message = String(firstError[0]);
        }
      }
    } catch {
      // Keep fallback message.
    }

    if (response.status === 401) {
      clearAuthToken();
    }

    throw new Error(message);
  }

  return (await response.json()) as T;
}

export function getApiBaseUrl(): string {
  return API_BASE_URL;
}
