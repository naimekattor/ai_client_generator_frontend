"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { leadsApi } from "@/lib/api-client";
import Link from "next/link";

export default function ImportPage() {
  const [importData, setImportData] = useState<any[]>([]);
  const [importError, setImportError] = useState<string>("");
  const [importSuccess, setImportSuccess] = useState(false);

  const importMutation = useMutation({
    mutationFn: async () => {
      if (importData.length === 0) {
        throw new Error("No leads to import");
      }
      const response = await leadsApi.import({
        leads: importData,
        source: "csv",
      });
      return response.data;
    },
    onSuccess: (data: any) => {
      if (data.failed > 0 && data.imported === 0) {
        setImportError(`Import failed: ${data.errors.map((e: any) => `Row ${e.row}: ${e.error}`).join(", ")}`);
        setImportSuccess(false);
      } else if (data.failed > 0 && data.imported > 0) {
        setImportSuccess(true);
        setImportError(`Imported ${data.imported} leads, but ${data.failed} failed. Errors: ${data.errors.map((e: any) => `Row ${e.row}: ${e.error}`).join(", ")}`);
        setImportData([]);
      } else {
        setImportSuccess(true);
        setImportData([]);
        setImportError("");
      }
    },
    onError: (error: any) => {
      setImportError(error.message || "Import failed");
    },
  });

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const csv = (event.target?.result as string).replace(/^\uFEFF/, "");
        const lines = csv.split(/\r?\n/).filter((line) => line.trim());
        const headers = lines[0].split(",").map((h) => h.replace(/['"\s_-]/g, "").trim().toLowerCase());

        const leads = lines.slice(1).map((line) => {
          const values = line.split(",").map((v) => v.trim());
          const lead: any = {};
          headers.forEach((header, index) => {
            const h = header;
            const val = values[index]?.replace(/^["']|["']$/g, "").trim();
            
            if (h === "companyname" || h === "company" || h === "name" || h === "firm" || h === "organization" || h === "org") {
              lead.companyName = val;
            } else if (h === "website" || h === "domain" || h === "url" || h === "site" || h === "link") {
              lead.website = val;
            } else if (h === "email" || h === "emailaddress" || h === "mail" || h === "contactemail") {
              lead.email = val;
            } else if (h === "phone" || h === "phonenumber" || h === "telephone" || h === "tel" || h === "phone_number") {
              lead.phone = val;
            } else if (h === "industry" || h === "sector" || h === "category" || h === "niche") {
              lead.industry = val;
            } else if (h === "country" || h === "location" || h === "nation" || h === "state") {
              lead.country = val;
            } else if (h === "notes" || h === "note" || h === "description" || h === "comment" || h === "comments") {
              lead.notes = val;
            }
          });
          return lead;
        });

        setImportData(leads);
        setImportError("");
        setImportSuccess(false);
      } catch (error: any) {
        setImportError("Failed to parse CSV: " + error.message);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/leads" className="text-blue-600 hover:underline text-sm mb-4 block">
            ← Back to Leads
          </Link>
          <h1 className="text-3xl font-bold text-slate-900">Import Leads</h1>
          <p className="text-slate-600 mt-2">Upload a CSV file with leads data</p>
        </div>

        {/* CSV Format Guide */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <h2 className="font-semibold text-blue-900 mb-2">CSV Format Required:</h2>
          <p className="text-sm text-blue-800">
            Company Name, Website, Email, Phone, Industry, Country, Notes
          </p>
        </div>

        {/* Upload Section */}
        <div className="bg-white rounded-lg shadow p-8 mb-8">
          <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center">
            <input
              type="file"
              accept=".csv"
              onChange={handleCSVUpload}
              className="hidden"
              id="csv-upload"
            />
            <label
              htmlFor="csv-upload"
              className="cursor-pointer block hover:bg-slate-50 p-4 rounded-lg"
            >
              <p className="text-lg font-medium text-slate-900">Upload CSV File</p>
              <p className="text-sm text-slate-600 mt-2">Click to select or drag and drop</p>
            </label>
          </div>
        </div>

        {/* Preview */}
        {importData.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">Preview ({importData.length} leads)</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-100 border-b">
                  <tr>
                    <th className="px-4 py-2 text-left">Company</th>
                    <th className="px-4 py-2 text-left">Website</th>
                    <th className="px-4 py-2 text-left">Email</th>
                    <th className="px-4 py-2 text-left">Industry</th>
                  </tr>
                </thead>
                <tbody>
                  {importData.slice(0, 5).map((lead, index) => (
                    <tr key={index} className="border-b">
                      <td className="px-4 py-2">{lead.companyName}</td>
                      <td className="px-4 py-2">{lead.website}</td>
                      <td className="px-4 py-2">{lead.email}</td>
                      <td className="px-4 py-2">{lead.industry}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {importData.length > 5 && (
              <p className="text-sm text-slate-600 mt-4">
                ...and {importData.length - 5} more leads
              </p>
            )}
          </div>
        )}

        {/* Messages */}
        {importError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
            <p className="text-red-800">{importError}</p>
          </div>
        )}

        {importSuccess && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-8">
            <p className="text-green-800">✓ Leads imported successfully!</p>
          </div>
        )}

        {/* Actions */}
        {importData.length > 0 && (
          <div className="flex gap-4">
            <button
              onClick={() => importMutation.mutate()}
              disabled={importMutation.isPending}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              {importMutation.isPending ? "Importing..." : "Import Leads"}
            </button>
            <button
              onClick={() => setImportData([])}
              className="px-6 py-3 border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              Clear
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
