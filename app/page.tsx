"use client";

import { FormEvent, useEffect, useState } from "react";
import { AdminApiClient } from "../lib/api";

type UserSummary = {
  id: string;
  email: string | null;
  name: string | null;
  phone: string | null;
  companyName: string | null;
  createdAt: string;
  updatedAt: string;
};

const apiClient = new AdminApiClient();

export default function AdminHomePage() {
  const [adminKey, setAdminKey] = useState("");
  const [stored, setStored] = useState(false);
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    const key = window.localStorage.getItem("AGRIBOOK_ADMIN_KEY");
    if (key) {
      setAdminKey(key);
      setStored(true);
    }
  }, []);

  const handleLoadUsers = async (e?: FormEvent) => {
    e?.preventDefault();
    setError(null);
    setSuccess(null);

    if (!adminKey.trim()) {
      setError("Admin key is required");
      return;
    }

    try {
      setLoading(true);
      const list = await apiClient.listUsers(adminKey.trim());
      setUsers(list);
      window.localStorage.setItem("AGRIBOOK_ADMIN_KEY", adminKey.trim());
      setStored(true);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!selectedUserId) {
      setError("Please select a user");
      return;
    }
    if (!newPassword.trim()) {
      setError("New password is required");
      return;
    }

    try {
      setPasswordLoading(true);
      await apiClient.adminResetPassword(selectedUserId, newPassword.trim(), adminKey.trim());
      
      // Find the selected user to show their name/email in success message
      const selectedUser = users.find(u => u.id === selectedUserId);
      const userIdentifier = selectedUser?.name || selectedUser?.email || selectedUser?.phone || selectedUserId;
      setSuccess(`✅ Password changed successfully for ${userIdentifier}`);
      setNewPassword("");
      
      // Auto-dismiss success message after 5 seconds
      setTimeout(() => {
        setSuccess(null);
      }, 5000);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Failed to reset password");
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold mb-2 text-slate-900">Admin Authentication</h2>
        <p className="text-sm text-slate-600 mb-3">
          Enter the admin API key configured on the backend as <code className="bg-slate-100 px-1 py-0.5 rounded text-xs">ADMIN_API_KEY</code>.
        </p>
        <form onSubmit={handleLoadUsers} className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="password"
            placeholder="Admin key"
            className="flex-1 rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
            disabled={loading}
          >
            {loading ? "Loading..." : stored ? "Reload users" : "Load users"}
          </button>
        </form>
      </section>

      {error && (
        <div className="rounded-lg border-2 border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 shadow-sm">
          <span className="font-semibold">Error:</span> {error}
        </div>
      )}
      {success && (
        <div className="rounded-lg border-2 border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 shadow-sm">
          {success}
        </div>
      )}

      <section className="grid gap-6 md:grid-cols-[2fr,1.2fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Users</h2>
            <span className="text-xs text-slate-500">
              {users.length} user{users.length === 1 ? "" : "s"}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700">
                <tr>
                  <th className="px-3 py-2 font-medium">Select</th>
                  <th className="px-3 py-2 font-medium">Name</th>
                  <th className="px-3 py-2 font-medium">Email</th>
                  <th className="px-3 py-2 font-medium">Phone</th>
                  <th className="px-3 py-2 font-medium">Company</th>
                  <th className="px-3 py-2 font-medium">Created</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr
                    key={u.id}
                    className={
                      "border-t border-slate-100 hover:bg-slate-50 " +
                      (selectedUserId === u.id ? "bg-emerald-50" : "")
                    }
                  >
                    <td className="px-3 py-2">
                      <input
                        type="radio"
                        name="selectedUser"
                        checked={selectedUserId === u.id}
                        onChange={() => setSelectedUserId(u.id)}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <div className="font-medium text-slate-900 text-xs">{u.name || "—"}</div>
                      <div className="text-[10px] text-slate-500">{u.id}</div>
                    </td>
                    <td className="px-3 py-2 text-slate-700">{u.email || "—"}</td>
                    <td className="px-3 py-2 text-slate-700">{u.phone || "—"}</td>
                    <td className="px-3 py-2 text-slate-700">{u.companyName || "—"}</td>
                    <td className="px-3 py-2 text-slate-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-3 py-6 text-center text-sm text-slate-500"
                    >
                      {loading
                        ? "Loading users..."
                        : "No users loaded yet. Enter admin key and click \"Load users\"."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-lg font-semibold mb-3 text-slate-900">Reset Password</h2>
          <form onSubmit={handleResetPassword} className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Selected user
              </label>
              <div className="rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
                {selectedUserId
                  ? selectedUserId
                  : "No user selected. Choose a user from the table on the left."}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                New password
              </label>
              <input
                type="password"
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
              />
              <p className="mt-1 text-xs text-slate-500">
                Must satisfy the same password rules as the mobile app (length / complexity).
              </p>
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center rounded bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
              disabled={passwordLoading}
            >
              {passwordLoading ? "Resetting..." : "Reset password"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}


