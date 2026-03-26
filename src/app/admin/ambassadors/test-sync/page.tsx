"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  TestTube,
  Cloud,
  CloudOff,
  CheckCircle,
  XCircle,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";

interface PortalConfig {
  configured: boolean;
  portalUrl: string | null;
  hasApiKey: boolean;
  hasSecretKey: boolean;
  hasEncryptionKey: boolean;
}

interface SyncResult {
  memberId: string;
  memberName: string;
  email: string;
  success: boolean;
  peaceAmbassadorNumber?: string;
  portalUserId?: string;
  error?: string;
}

export default function TestSyncPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [config, setConfig] = useState<PortalConfig | null>(null);
  const [registrationId, setRegistrationId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [results, setResults] = useState<{
    message: string;
    results: SyncResult[];
    summary: { total: number; succeeded: number; failed: number };
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (session?.user) {
      fetchConfig();
    }
  }, [session]);

  const fetchConfig = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/ambassadors/test-sync");
      if (response.ok) {
        const data = await response.json();
        setConfig(data);
      }
    } catch (err) {
      console.error("Failed to fetch config:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestSync = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registrationId.trim()) return;

    setIsSyncing(true);
    setError(null);
    setResults(null);

    try {
      const response = await fetch("/api/admin/ambassadors/test-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationId: registrationId.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Sync failed");
        if (data.hint) {
          setError(`${data.error}\n\nHint: ${data.hint}`);
        }
      } else {
        setResults(data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sync failed");
    } finally {
      setIsSyncing(false);
    }
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <TestTube className="w-8 h-8 text-[#14B8A7]" />
          <h1 className="text-2xl font-bold text-gray-900">Test Portal Sync</h1>
        </div>
        <p className="text-gray-600">
          Test the portal integration without processing a real payment
        </p>
      </div>

      {/* Configuration Status */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Portal Configuration</h2>

        {config ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Portal URL</span>
              <span className="font-mono text-sm">
                {config.portalUrl || "Not configured"}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">API Key</span>
              {config.hasApiKey ? (
                <CheckCircle className="w-5 h-5 text-green-500" />
              ) : (
                <XCircle className="w-5 h-5 text-red-500" />
              )}
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Secret Key</span>
              {config.hasSecretKey ? (
                <CheckCircle className="w-5 h-5 text-green-500" />
              ) : (
                <XCircle className="w-5 h-5 text-red-500" />
              )}
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-gray-600">Encryption Key</span>
              {config.hasEncryptionKey ? (
                <CheckCircle className="w-5 h-5 text-green-500" />
              ) : (
                <XCircle className="w-5 h-5 text-red-500" />
              )}
            </div>

            {!config.configured && (
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-yellow-800">Portal not configured</p>
                  <p className="text-sm text-yellow-700 mt-1">
                    Add the following to your .env file:
                  </p>
                  <pre className="text-xs bg-yellow-100 p-2 rounded mt-2 overflow-x-auto">
{`PORTAL_API_URL=http://localhost:3001
PORTAL_API_KEY=your-api-key
PORTAL_SECRET_KEY=your-secret-key
EMAIL_ENCRYPTION_KEY=64-hex-characters`}
                  </pre>
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="text-gray-500">Loading configuration...</p>
        )}
      </div>

      {/* Test Form */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Run Test Sync</h2>

        <form onSubmit={handleTestSync} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Registration ID
            </label>
            <input
              type="text"
              value={registrationId}
              onChange={(e) => setRegistrationId(e.target.value)}
              placeholder="Enter registration ID (e.g., cm123abc...)"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14B8A7]/20 focus:border-[#14B8A7]"
              disabled={!config?.configured || isSyncing}
            />
            <p className="text-sm text-gray-500 mt-1">
              Find registration IDs in{" "}
              <a href="/admin/ambassadors/registrations" className="text-[#14B8A7] hover:underline">
                Registrations
              </a>
            </p>
          </div>

          <button
            type="submit"
            disabled={!config?.configured || !registrationId.trim() || isSyncing}
            className="w-full px-4 py-3 bg-[#14B8A7] text-white rounded-lg hover:bg-[#0D9485] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium"
          >
            {isSyncing ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                Syncing...
              </>
            ) : (
              <>
                <Cloud className="w-5 h-5" />
                Test Portal Sync
              </>
            )}
          </button>
        </form>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-6">
          <div className="flex items-start gap-3">
            <CloudOff className="w-6 h-6 text-red-500 flex-shrink-0" />
            <div>
              <h3 className="font-medium text-red-800">Sync Failed</h3>
              <pre className="text-sm text-red-700 mt-2 whitespace-pre-wrap">{error}</pre>
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      {results && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Sync Results</h2>

          <div className="mb-4 p-4 bg-gray-50 rounded-lg">
            <p className="font-medium text-gray-900">{results.message}</p>
            <div className="flex gap-4 mt-2 text-sm">
              <span className="text-green-600">
                ✓ {results.summary.succeeded} succeeded
              </span>
              {results.summary.failed > 0 && (
                <span className="text-red-600">
                  ✗ {results.summary.failed} failed
                </span>
              )}
            </div>
          </div>

          <div className="space-y-3">
            {results.results.map((result) => (
              <div
                key={result.memberId}
                className={`p-4 rounded-lg border ${
                  result.success
                    ? "bg-green-50 border-green-200"
                    : "bg-red-50 border-red-200"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{result.memberName}</p>
                    <p className="text-sm text-gray-600">{result.email}</p>
                    {result.success && result.peaceAmbassadorNumber && (
                      <p className="mt-2 font-mono text-[#14B8A7]">
                        PA# {result.peaceAmbassadorNumber}
                      </p>
                    )}
                    {result.error && (
                      <p className="mt-2 text-sm text-red-600">{result.error}</p>
                    )}
                  </div>
                  {result.success ? (
                    <CheckCircle className="w-6 h-6 text-green-500" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-500" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
