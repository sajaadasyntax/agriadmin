const DEFAULT_API_URL = process.env.NEXT_PUBLIC_API_URL || "https://getbk.xyz/api";

export class AdminApiClient {
  private baseUrl: string;

  constructor() {
    // Normalize to avoid trailing slash issues
    this.baseUrl = DEFAULT_API_URL.replace(/\/+$/, "");
  }

  private async handleResponse<T>(res: Response): Promise<T> {
    if (!res.ok) {
      let message = `Request failed with status ${res.status}`;
      try {
        const data = await res.json();
        if (data?.message) {
          message = data.message;
        }
      } catch {
        // ignore JSON parse errors
      }
      throw new Error(message);
    }
    return res.json() as Promise<T>;
  }

  async listUsers(adminKey: string) {
    const res = await fetch(`${this.baseUrl}/users/admin/list`, {
      headers: {
        "Content-Type": "application/json",
        "x-admin-key": adminKey,
      },
      cache: "no-store",
    });
    return this.handleResponse<any[]>(res);
  }

  async adminResetPassword(userId: string, newPassword: string, adminKey: string) {
    const res = await fetch(`${this.baseUrl}/users/${encodeURIComponent(userId)}/admin-reset-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-key": adminKey,
      },
      body: JSON.stringify({ newPassword }),
    });
    // No payload needed on success
    if (!res.ok) {
      let message = `Request failed with status ${res.status}`;
      try {
        const data = await res.json();
        if (data?.message) {
          message = data.message;
        }
      } catch {
        // ignore
      }
      throw new Error(message);
    }
  }
}


