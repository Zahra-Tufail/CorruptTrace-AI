
"use client";

import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8002";

export default function AdminPage() {
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [model, setModel] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAdminData() {
      const token = localStorage.getItem("access_token");

      try {
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const responses = await Promise.all([
          fetch(`${API}/admin/users`, { headers }),
          fetch(`${API}/admin/activity-logs`, { headers }),
          fetch(`${API}/admin/model-status`, { headers }),
        ]);

        if (responses.some((response) => response.status === 401)) {
          setError("Your session has expired. Please log in again.");
          return;
        }

        if (responses.some((response) => response.status === 403)) {
          setError("Admin access is required to view this page.");
          return;
        }

        if (responses.some((response) => !response.ok)) {
          throw new Error("Unable to load administration data.");
        }

        const [userData, logData, modelData] = await Promise.all(
          responses.map((response) => response.json())
        );

        setUsers(userData);
        setLogs(logData);
        setModel(modelData);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    loadAdminData();
  }, []);

  if (loading) {
    return <div className="p-8 text-slate-500">Loading administration...</div>;
  }

  if (error) {
    return (
      <div className="m-8 rounded-xl border border-rose-200 bg-rose-50 p-6 text-rose-700">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-8 p-8">
      <div>
        <h1 className="font-[var(--font-playfair)] text-3xl text-slate-900">
          Administration
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Manage platform users, monitor activity and inspect model status.
        </p>
      </div>

      {/* Overview */}
      <div className="grid gap-5 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-500">Registered Users</p>
          <h2 className="mt-3 font-[var(--font-playfair)] text-3xl text-slate-900">
            {users.length}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-500">Activity Records</p>
          <h2 className="mt-3 font-[var(--font-playfair)] text-3xl text-slate-900">
            {logs.length}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-500">ML Model Status</p>
          <h2 className="mt-3 text-xl text-slate-900">
            {model?.model_available ? "Available" : "Not Available"}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {model?.model_name} · {model?.model_version}
          </p>
        </div>
      </div>

      {/* Users */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-6">
          <h2 className="text-lg text-slate-900">User Management</h2>
          <p className="mt-1 text-sm text-slate-500">
            Registered accounts and access roles.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="p-4">Username</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Created</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t border-slate-100">
                  <td className="p-4 text-slate-800">{user.username}</td>
                  <td className="p-4 text-slate-600">{user.email}</td>
                  <td className="p-4">
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700">
                      {user.role}
                    </span>
                  </td>
                  <td className="p-4 text-slate-500">
                    {user.created_at
                      ? new Date(user.created_at).toLocaleDateString()
                      : "—"}
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-6 text-center text-slate-400">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Model Management */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg text-slate-900">Model Management</h2>
        <p className="mt-1 text-sm text-slate-500">
          Current machine learning model information.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs text-slate-400">Model</p>
            <p className="mt-1 text-slate-800">{model?.model_name}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Version</p>
            <p className="mt-1 text-slate-800">{model?.model_version}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Model File</p>
            <p className="mt-1 text-slate-800">
              {model?.model_available ? "Available" : "Missing"}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Evaluation Metrics</p>
            <p className="mt-1 text-slate-800">
              {model?.metrics_available ? "Available" : "Missing"}
            </p>
          </div>
        </div>
      </section>

      {/* Activity Logs */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-6">
          <h2 className="text-lg text-slate-900">Activity Logs</h2>
          <p className="mt-1 text-sm text-slate-500">
            Latest recorded platform activities.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="p-4">User ID</th>
                <th className="p-4">Action</th>
                <th className="p-4">Details</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-t border-slate-100">
                  <td className="p-4 text-slate-600">{log.user_id ?? "—"}</td>
                  <td className="p-4 text-slate-800">{log.action}</td>
                  <td className="p-4 text-slate-600">{log.details || "—"}</td>
                  <td className="p-4 text-slate-500">
                    {log.created_at
                      ? new Date(log.created_at).toLocaleString()
                      : "—"}
                  </td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-6 text-center text-slate-400">
                    No activity records yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <p className="text-xs text-slate-400">
        Administrative access is restricted to authorized accounts.
      </p>
    </div>
  );
}
