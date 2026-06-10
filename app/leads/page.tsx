"use client";

import { useQuery } from "@tanstack/react-query";
import { leadsApi } from "@/lib/api-client";
import Link from "next/link";
import { useState } from "react";
import { getStatusColor, getStatusLabel, formatDate } from "@/lib/utils";

export default function LeadsPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>("");

  const { data, isLoading, error } = useQuery({
    queryKey: ["leads", page, statusFilter],
    queryFn: async () => {
      const response = await leadsApi.getAll(page, 10, statusFilter || undefined);
      return response.data;
    },
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Leads</h1>
            <p className="text-slate-600 mt-2">Manage your lead pipeline</p>
          </div>
          <div className="flex gap-4">
            <Link
              href="/leads/new"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Add Lead
            </Link>
            <Link
              href="/import"
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Import Leads
            </Link>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 flex gap-4">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-4 py-2 border border-slate-300 rounded-lg"
          >
            <option value="">All Statuses</option>
            <option value="NEW">New</option>
            <option value="QUEUED">Queued</option>
            <option value="AUDITING">Auditing</option>
            <option value="AUDIT_COMPLETE">Audit Complete</option>
            <option value="EMAIL_SENT">Email Sent</option>
            <option value="REPLIED">Replied</option>
            <option value="INTERESTED">Interested</option>
            <option value="WON">Won</option>
            <option value="LOST">Lost</option>
          </select>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-100 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  Company
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  Created
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-600">
                    Loading...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-red-600">
                    Error loading leads
                  </td>
                </tr>
              ) : data?.data?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-600">
                    No leads found
                  </td>
                </tr>
              ) : (
                data?.data?.map((lead: any) => (
                  <tr key={lead.id} className="border-b hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <Link href={`/leads/${lead.id}`} className="text-blue-600 hover:underline">
                        {lead.companyName}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{lead.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(lead.status)}`}>
                        {getStatusLabel(lead.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {formatDate(lead.createdAt)}
                    </td>
                    <td className="px-6 py-4">
                      <Link
                        href={`/leads/${lead.id}`}
                        className="text-blue-600 hover:underline text-sm"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && (
          <div className="mt-6 flex justify-between items-center">
            <p className="text-sm text-slate-600">
              Page {data.page} of {data.totalPages} (Total: {data.total} leads)
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="px-4 py-2 border border-slate-300 rounded-lg disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => setPage(Math.min(data.totalPages, page + 1))}
                disabled={page === data.totalPages}
                className="px-4 py-2 border border-slate-300 rounded-lg disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
