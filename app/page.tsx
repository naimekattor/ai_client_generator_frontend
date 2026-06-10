"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { leadsApi } from "@/lib/api-client";
import Link from "next/link";

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const response = await leadsApi.getDashboard();
      return response.data;
    },
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">AI Client Generator</h1>
          <p className="text-slate-600 mt-2">Manage your lead pipeline and automated outreach</p>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            label="Total Leads"
            value={stats?.totalLeads || 0}
            icon="📊"
          />
          <StatCard
            label="Pending Audits"
            value={stats?.pendingAudits || 0}
            icon="⏳"
          />
          <StatCard
            label="Completed Audits"
            value={stats?.completedAudits || 0}
            icon="✅"
          />
          <StatCard
            label="Emails Sent"
            value={stats?.emailsSent || 0}
            icon="📧"
          />
          <StatCard
            label="Replies"
            value={stats?.replies || 0}
            icon="💬"
          />
          <StatCard
            label="Interested Leads"
            value={stats?.interestedLeads || 0}
            icon="🎯"
          />
          <StatCard
            label="Quotes Sent"
            value={stats?.quotesSent || 0}
            icon="📝"
          />
          <StatCard
            label="Won Projects"
            value={stats?.wonProjects || 0}
            icon="🏆"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mb-8">
          <Link
            href="/leads"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Manage Leads
          </Link>
          <Link
            href="/import"
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Import Leads
          </Link>
        </div>

        {/* Coming Soon Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
            <p className="text-slate-600">Coming soon...</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Pipeline Overview</h2>
            <p className="text-slate-600">Coming soon...</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: string }) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-slate-600 text-sm">{label}</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
        </div>
        <span className="text-3xl">{icon}</span>
      </div>
    </div>
  );
}
