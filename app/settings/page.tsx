"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { settingsApi } from "@/lib/api-client";
import { useState, useEffect } from "react";

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [keyTestResult, setKeyTestResult] = useState<{ ok: boolean; message: string; errorType?: string | null; fixUrl?: string; fixSteps?: string[] } | null>(null);
  const [keyTesting, setKeyTesting] = useState(false);
  const [formData, setFormData] = useState({
    agencyName: "",
    aiProvider: "OPENAI",
    aiModel: "gpt-4-turbo",
    apiKey: "",
    googleSheetsApiKey: "",
    emailProvider: "SMTP",
    smtpHost: "",
    smtpPort: 587,
    smtpUser: "",
    smtpPassword: "",
    smtpFrom: "",
    resendApiKey: "",
    coldEmailPrompt: "",
    reportPrompt: "",
  });

  const { data: settings, isLoading } = useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const response = await settingsApi.get();
      return response.data;
    },
  });

  useEffect(() => {
    if (settings) {
      setFormData({
        agencyName: settings.agencyName || "",
        aiProvider: settings.aiProvider || "OPENAI",
        aiModel: settings.aiModel || "gpt-4-turbo",
        apiKey: settings.apiKey || "",
        googleSheetsApiKey: settings.googleSheetsApiKey || "",
        emailProvider: settings.emailProvider || "SMTP",
        smtpHost: settings.smtpHost || "",
        smtpPort: settings.smtpPort || 587,
        smtpUser: settings.smtpUser || "",
        smtpPassword: settings.smtpPassword || "",
        smtpFrom: settings.smtpFrom || "",
        resendApiKey: settings.resendApiKey || "",
        coldEmailPrompt: settings.coldEmailPrompt || "",
        reportPrompt: settings.reportPrompt || "",
      });
    }
  }, [settings]);

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await settingsApi.update(data);
      return response.data;
    },
    onSuccess: () => {
      setSuccessMsg("Settings updated successfully!");
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      setTimeout(() => setSuccessMsg(""), 3000);
    },
    onError: (err: any) => {
      setErrorMsg(err.message || "Failed to save settings");
      setTimeout(() => setErrorMsg(""), 4000);
    },
  });

  const handleTestGoogleKey = async () => {
    setKeyTesting(true);
    setKeyTestResult(null);
    try {
      const res = await settingsApi.testGoogleKey();
      setKeyTestResult(res.data);
    } catch (err: any) {
      setKeyTestResult({ ok: false, message: err.message || "Request failed" });
    } finally {
      setKeyTesting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = {
        ...prev,
        [name]: name === "smtpPort" ? parseInt(value) || 587 : value,
      };
      if (name === "aiProvider") {
        if (value === "GEMINI") {
          updated.aiModel = "gemini-1.5-flash";
        } else if (value === "GROK") {
          updated.aiModel = "grok-2-latest";
        } else if (value === "OPENAI") {
          updated.aiModel = "gpt-4-turbo";
        }
      }
      return updated;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-slate-600">Loading settings...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
          <p className="mt-2 text-sm text-slate-600">
            Configure your AI agents, email outreach gateway, and agency templates.
          </p>
        </div>

        {successMsg && (
          <div className="mb-6 rounded-lg bg-emerald-50 p-4 text-sm font-medium text-emerald-800 border border-emerald-200">
            ✓ {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm font-medium text-red-800 border border-red-200">
            ⚠️ {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Branding */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 border-b pb-2">Agency Details</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Agency Name
                </label>
                <input
                  type="text"
                  name="agencyName"
                  value={formData.agencyName}
                  onChange={handleChange}
                  placeholder="e.g. Acme Agency"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* AI Settings */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 border-b pb-2">AI Provider Credentials</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  AI Provider
                </label>
                <select
                  name="aiProvider"
                  value={formData.aiProvider}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none bg-white"
                >
                  <option value="OPENAI">OpenAI</option>
                  <option value="GEMINI">Google AI Studio (Gemini)</option>
                  <option value="GROK">xAI Grok</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Model Name
                </label>
                <input
                  type="text"
                  name="aiModel"
                  value={formData.aiModel}
                  onChange={handleChange}
                  placeholder={formData.aiProvider === "GEMINI" ? "gemini-1.5-flash" : formData.aiProvider === "GROK" ? "grok-2-latest" : "gpt-4-turbo"}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  {formData.aiProvider === "GEMINI"
                    ? "Google AI Studio API Key"
                    : formData.aiProvider === "GROK"
                    ? "xAI Grok API Key"
                    : "OpenAI API Key"}
                </label>
                <input
                  type="password"
                  name="apiKey"
                  value={formData.apiKey}
                  onChange={handleChange}
                  placeholder={
                    formData.aiProvider === "GEMINI"
                      ? "AIzaSy..."
                      : formData.aiProvider === "GROK"
                      ? "xai-..."
                      : "sk-..."
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              * Leave API Key blank to fall back to environment variables in your backend <code>.env</code> file (e.g. <code>GEMINI_API_KEY</code>, <code>GROK_API_KEY</code>, or <code>OPENAI_API_KEY</code>), or to run in sandbox simulation mode.
            </p>
          </div>

          {/* Google Settings */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 border-b pb-2">Google Cloud Gateway</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Google Sheets / PageSpeed API Key
                </label>
                <input
                  type="password"
                  name="googleSheetsApiKey"
                  value={formData.googleSheetsApiKey}
                  onChange={handleChange}
                  placeholder="AIzaSy..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={handleTestGoogleKey}
                  disabled={keyTesting}
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {keyTesting ? "🔄 Testing…" : "🧪 Test PageSpeed API Key"}
                </button>
              </div>
            </div>

            {/* Test Result Panel */}
            {keyTestResult && (
              <div className={`mt-4 rounded-lg border text-sm overflow-hidden ${
                keyTestResult.ok ? "border-emerald-200" : "border-red-200"
              }`}>
                {/* Header bar */}
                <div className={`px-4 py-3 flex items-center gap-2 font-semibold ${
                  keyTestResult.ok ? "bg-emerald-500 text-white" : "bg-red-500 text-white"
                }`}>
                  {keyTestResult.ok ? "✅ API Key Working" : (() => {
                    if (keyTestResult.errorType === "KEY_RESTRICTION") return "🔒 API Key Has Restrictions";
                    if (keyTestResult.errorType === "SERVICE_DISABLED") return "🚫 PageSpeed API Not Enabled";
                    if (keyTestResult.errorType === "INVALID_KEY") return "❌ Invalid API Key";
                    return "❌ API Key Failed";
                  })()}
                </div>
                {/* Body */}
                <div className={`p-4 space-y-3 ${
                  keyTestResult.ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-900"
                }`}>
                  <p className="text-xs">{keyTestResult.message}</p>

                  {/* KEY_RESTRICTION: key restricts which APIs it can call */}
                  {keyTestResult.errorType === "KEY_RESTRICTION" && keyTestResult.fixUrl && (
                    <div className="bg-white border border-red-200 rounded-lg p-3 space-y-2">
                      <p className="font-semibold text-red-800 text-xs uppercase tracking-wide">🔧 Fix — Remove API Restriction on Your Key</p>
                      <p className="text-xs text-slate-700">
                        Your API key has <strong>API restrictions</strong> enabled that block PageSpeed Insights. The API is enabled in your project, but the key isn&apos;t allowed to call it.
                      </p>
                      <ol className="list-decimal list-inside space-y-2 text-xs text-slate-700">
                        <li>
                          Click{" "}
                          <a
                            href={keyTestResult.fixUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-blue-600 underline hover:text-blue-800"
                          >
                            Open API Key in Google Cloud Console ↗
                          </a>
                        </li>
                        <li>Scroll to <strong>"API restrictions"</strong></li>
                        <li>Select <strong>"Don&apos;t restrict key"</strong> <em>(easiest fix)</em> — OR — click Restrict key → tick <strong>PageSpeed Insights API</strong></li>
                        <li>Click <strong>Save</strong>, wait ~1 minute, then click Test again</li>
                      </ol>
                    </div>
                  )}

                  {/* SERVICE_DISABLED: API not turned on in the project */}
                  {keyTestResult.errorType === "SERVICE_DISABLED" && keyTestResult.fixUrl && (
                    <div className="bg-white border border-red-200 rounded-lg p-3 space-y-2">
                      <p className="font-semibold text-red-800 text-xs uppercase tracking-wide">🔧 Fix — Enable PageSpeed Insights API</p>
                      <ol className="list-decimal list-inside space-y-1 text-xs text-slate-700">
                        <li>
                          <a
                            href={keyTestResult.fixUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-blue-600 underline hover:text-blue-800"
                          >
                            Enable PageSpeed Insights API ↗
                          </a>
                          {" "}in Google Cloud Console and press <strong>Enable</strong>
                        </li>
                        <li>Wait ~1 minute, then click Test again</li>
                      </ol>
                    </div>
                  )}

                  {/* INVALID_KEY */}
                  {keyTestResult.errorType === "INVALID_KEY" && keyTestResult.fixUrl && (
                    <div className="bg-white border border-red-200 rounded-lg p-3 text-xs text-slate-700">
                      <p className="font-semibold text-red-800 mb-1">🔧 Fix — Create a New API Key</p>
                      <p>Go to{" "}
                        <a href={keyTestResult.fixUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">
                          Google Cloud → Credentials ↗
                        </a>{" "}
                        and create a new API key. Paste it above and Save.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <p className="mt-3 text-xs text-slate-500">
              * Paste your Google Sheets / PageSpeed API Key here. Use the <strong>Test</strong> button to verify the key works before running audits.
            </p>
          </div>



          <div className="flex justify-end gap-4">
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow hover:bg-blue-700 disabled:opacity-50"
            >
              {updateMutation.isPending ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
