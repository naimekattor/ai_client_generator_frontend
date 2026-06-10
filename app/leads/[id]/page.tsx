"use client";

import { useQuery } from "@tanstack/react-query";
import { leadsApi } from "@/lib/api-client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getStatusColor, getStatusLabel, formatDateTime } from "@/lib/utils";

export default function LeadDetailPage() {
  const params = useParams();
  const leadId = params.id as string;

  const { data: lead, isLoading, error } = useQuery({
    queryKey: ["lead", leadId],
    queryFn: async () => {
      const response = await leadsApi.getById(leadId);
      return response.data;
    },
    enabled: !!leadId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-600">Loading...</p>
      </div>
    );
  }

  if (error || !lead) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-red-600">Lead not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/leads" className="text-blue-600 hover:underline text-sm mb-4 block">
            ← Back to Leads
          </Link>
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">{lead.companyName}</h1>
              <p className="text-slate-600 mt-2">{lead.website}</p>
            </div>
            <span className={`px-4 py-2 rounded-full font-medium ${getStatusColor(lead.status)}`}>
              {getStatusLabel(lead.status)}
            </span>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Contact Information */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Contact Information</h2>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-slate-600">Email</p>
                  <p className="font-medium">{lead.email}</p>
                </div>
                {lead.phone && (
                  <div>
                    <p className="text-sm text-slate-600">Phone</p>
                    <p className="font-medium">{lead.phone}</p>
                  </div>
                )}
                {lead.industry && (
                  <div>
                    <p className="text-sm text-slate-600">Industry</p>
                    <p className="font-medium">{lead.industry}</p>
                  </div>
                )}
                {lead.country && (
                  <div>
                    <p className="text-sm text-slate-600">Country</p>
                    <p className="font-medium">{lead.country}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Audit Section */}
            {lead.audits && lead.audits.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold mb-4">Audit History</h2>
                <div className="space-y-2">
                  {lead.audits.map((audit: any) => (
                    <div key={audit.id} className="text-sm">
                      <p>
                        <strong>Status:</strong> {audit.status}
                      </p>
                      {audit.results && (
                        <div className="mt-2 text-xs text-slate-600">
                          <p>Overall Score: {audit.results.overallScore}/100</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            {lead.notes && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold mb-4">Notes</h2>
                <p className="text-slate-700">{lead.notes}</p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Actions */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Actions</h2>
              <div className="space-y-2">
                <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                  Queue for Audit
                </button>
                <button className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm">
                  Generate Email
                </button>
                <button className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm">
                  Generate Quote
                </button>
              </div>
            </div>

            {/* Activity */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Activity</h2>
              <div className="space-y-2 text-sm text-slate-600">
                <p>Created: {formatDateTime(lead.createdAt)}</p>
                {lead.lastContactedAt && (
                  <p>Last Contacted: {formatDateTime(lead.lastContactedAt)}</p>
                )}
                {lead.lastRepliedAt && <p>Last Replied: {formatDateTime(lead.lastRepliedAt)}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
