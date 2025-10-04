import React, { useEffect, useState } from "react";
import {
  User,
  LogOut,
  Loader2,
  FileText,
  RefreshCw,
} from "lucide-react";
import { api } from "../lib/api";
import { decodeClaims } from "../lib/auth";

type Role = "staff" | "registrar" | "admin";

export default function AuditTrailView() {
  // Authentication Check
  const claims = React.useMemo(
    () => decodeClaims(localStorage.getItem("access_token")),
    []
  );
  const role = claims?.permission as Role;

  const [logs, setLogs] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

const fetchLogs = async () => {
  setLoading(true);
  setError(null);
  try {
    // Use your API instance which already points to the backend
    const { data } = await api.get("/logs/audit", {
      responseType: "text",
    });
    setLogs(data);
  } catch (e: any) {
    setError(
      e?.response?.data?.message || "Failed to load audit logs"
    );
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    if (role === "admin") {
      fetchLogs();
    }
  }, [role]);

  // Early Exit if not Admin
  if (role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-6 bg-white rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold text-red-600 mb-2">
            Access Denied
          </h2>
          <p className="text-gray-600">
            You must be logged in as an administrator to view this page.
          </p>
          <button
            onClick={() => window.location.replace("/")}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    window.location.replace("/");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-screen-2xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              <span className="text-red-500">Admin</span>: Audit Trail
            </h1>
            <p className="text-sm text-gray-600 mt-1 flex items-center gap-2">
              <User className="w-4 h-4" />
              Administrator Access
            </p>
          </div>
          <div className="flex gap-2 sm:gap-3">
            <button
              onClick={fetchLogs}
              disabled={loading}
              className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 text-sm bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Log Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-screen-2xl mx-auto w-full px-3 sm:px-6 lg:px-8 py-4">
        {/* Logs Display */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="w-5 h-5 text-gray-500" />
            <h2 className="text-xl font-semibold">Booking Transaction Logs</h2>
          </div>

          {error && (
            <div
              className="p-4 mb-4 text-sm text-red-700 bg-red-100 rounded-lg"
              role="alert"
            >
              <span className="font-medium">Error:</span> {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center p-8 text-gray-500">
              <Loader2 className="w-6 h-6 animate-spin mr-2" />
              Loading logs...
            </div>
          ) : logs ? (
            <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-auto max-h-[calc(100vh-250px)]">
              <pre className="whitespace-pre-wrap break-words">{logs}</pre>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              No logs available. Logs will appear here after booking transactions occur.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}