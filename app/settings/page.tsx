"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { settingsApi } from "@/lib/api-client";
import { useState, useEffect } from "react";

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "smtpPort" ? parseInt(value) || 587 : value,
    }));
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
                  placeholder={formData.aiProvider === "GEMINI" ? "gemini-2.5-flash" : formData.aiProvider === "GROK" ? "grok-2-latest" : "gpt-4-turbo"}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  API Key
                </label>
                <input
                  type="password"
                  name="apiKey"
                  value={formData.apiKey}
                  onChange={handleChange}
                  placeholder="••••••••••••••••"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              * Leave API Key blank to run in sandbox simulation mode using pre-built templates.
            </p>
          </div>

          {/* Google Settings */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 border-b pb-2">Google Cloud Gateway</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Google API Key (PageSpeed / Sheets)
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
            </div>
            <p className="mt-2 text-xs text-slate-500">
              * Configure a Google API key to authenticate Google PageSpeed Insights (Lighthouse) queries, preventing HTTP 429 rate limit exceptions.
            </p>
          </div>

          {/* Email Settings */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 border-b pb-2">Outreach Mail Gateway</h2>
            <div className="mb-4">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Mail Provider
              </label>
              <select
                name="emailProvider"
                value={formData.emailProvider}
                onChange={handleChange}
                className="w-full max-w-xs rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none bg-white"
              >
                <option value="SMTP">SMTP (General Server)</option>
                <option value="RESEND">Resend API</option>
              </select>
            </div>

            {formData.emailProvider === "SMTP" ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    SMTP Host
                  </label>
                  <input
                    type="text"
                    name="smtpHost"
                    value={formData.smtpHost}
                    onChange={handleChange}
                    placeholder="smtp.mailgun.org"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    SMTP Port
                  </label>
                  <input
                    type="number"
                    name="smtpPort"
                    value={formData.smtpPort}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Sender Email (From)
                  </label>
                  <input
                    type="text"
                    name="smtpFrom"
                    value={formData.smtpFrom}
                    onChange={handleChange}
                    placeholder="sender@agency.com"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    SMTP User
                  </label>
                  <input
                    type="text"
                    name="smtpUser"
                    value={formData.smtpUser}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    SMTP Password
                  </label>
                  <input
                    type="password"
                    name="smtpPassword"
                    value={formData.smtpPassword}
                    onChange={handleChange}
                    placeholder="••••••••••••••••"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Resend API Key
                </label>
                <input
                  type="password"
                  name="resendApiKey"
                  value={formData.resendApiKey}
                  onChange={handleChange}
                  placeholder="re_..."
                  className="w-full max-w-md rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            )}
            <p className="mt-2 text-xs text-slate-500">
              * If unconfigured, outbound emails will be saved locally to `backend/uploads/emails/` as text files.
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
