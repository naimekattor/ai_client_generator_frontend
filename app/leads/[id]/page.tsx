"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { leadsApi, emailsApi, auditsApi, jobsApi } from "@/lib/api-client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getStatusColor, getStatusLabel, formatDateTime } from "@/lib/utils";
import { useState } from "react";

export default function LeadDetailPage() {
  const params = useParams();
  const leadId = params.id as string;
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"email" | "followups" | "replies">("email");
  const [processingQueue, setProcessingQueue] = useState(false);

  // Fetch Lead details (includes audits, emails, followUps, etc.)
  const { data: lead, isLoading, error } = useQuery({
    queryKey: ["lead", leadId],
    queryFn: async () => {
      const response = await leadsApi.getById(leadId);
      return response.data;
    },
    enabled: !!leadId,
    refetchInterval: 10000, // Refresh every 10 seconds for real-time updates
  });

  // Fetch emails for this lead specifically
  const { data: emails } = useQuery({
    queryKey: ["lead-emails", leadId],
    queryFn: async () => {
      const response = await emailsApi.getAll(leadId);
      return response.data;
    },
    enabled: !!leadId,
  });

  // Fetch global job runner status
  const { data: queueStats } = useQuery({
    queryKey: ["queue-stats"],
    queryFn: async () => {
      const response = await jobsApi.getStatus();
      return response.data;
    },
    refetchInterval: 5000,
  });

  // Mutation: Queue Audit
  const queueAuditMutation = useMutation({
    mutationFn: async () => {
      await leadsApi.queueForAudit(leadId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lead", leadId] });
      queryClient.invalidateQueries({ queryKey: ["queue-stats"] });
    },
  });

  // Mutation: Regenerate Audit
  const regenerateAuditMutation = useMutation({
    mutationFn: async (auditId: string) => {
      await auditsApi.regenerate(auditId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lead", leadId] });
      queryClient.invalidateQueries({ queryKey: ["queue-stats"] });
    },
  });

  // Mutation: Send outreach email
  const sendEmailMutation = useMutation({
    mutationFn: async (emailId: string) => {
      await emailsApi.send(emailId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lead", leadId] });
      queryClient.invalidateQueries({ queryKey: ["lead-emails", leadId] });
    },
  });

  // Mutation: Run Background Job Queue
  const runQueueMutation = useMutation({
    mutationFn: async () => {
      setProcessingQueue(true);
      await jobsApi.runQueue();
      // wait a bit for database transactions to commit
      await new Promise((r) => setTimeout(r, 1000));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lead", leadId] });
      queryClient.invalidateQueries({ queryKey: ["lead-emails", leadId] });
      queryClient.invalidateQueries({ queryKey: ["queue-stats"] });
      setProcessingQueue(false);
    },
    onError: () => {
      setProcessingQueue(false);
    },
  });

  // Mutation: Simulate Client Reply
  const simulateReplyMutation = useMutation({
    mutationFn: async (classification: string) => {
      let bodyText = "Thanks for sending this over. Let's arrange a call next week.";
      if (classification === "NOT_INTERESTED") {
        bodyText = "Please stop emailing me. We are not interested.";
      }
      await emailsApi.simulateReply({
        leadId,
        classification,
        body: bodyText,
        subject: "RE: Quick feedback on our site",
        fromEmail: lead?.email,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lead", leadId] });
      queryClient.invalidateQueries({ queryKey: ["lead-emails", leadId] });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
          <p className="text-slate-600 text-sm font-medium">Loading Lead Data...</p>
        </div>
      </div>
    );
  }

  if (error || !lead) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center p-6 bg-white rounded-xl border max-w-sm">
          <p className="text-red-500 font-bold text-lg mb-2">Lead Not Found</p>
          <Link href="/leads" className="text-blue-600 hover:underline text-sm">
            ← Return to Leads List
          </Link>
        </div>
      </div>
    );
  }

  const activeAudit = lead.audits?.[0];
  const auditResults = activeAudit?.results;
  const auditEvidence = activeAudit?.evidence || [];
  
  // Find current outreach email (cold outreach type)
  const outreachEmail = emails?.find((e: any) => e.type === "COLD_OUTREACH");

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Top Status Banner */}
      <div className="bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <Link href="/leads" className="text-slate-400 hover:text-white text-xs font-semibold uppercase tracking-wider transition-colors mb-2 inline-block">
              ← Back to Leads
            </Link>
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold tracking-tight">{lead.companyName}</h1>
              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusColor(lead.status)}`}>
                {getStatusLabel(lead.status)}
              </span>
            </div>
            <p className="text-slate-400 text-sm mt-1">Website URL: <a href={lead.website.startsWith("http") ? lead.website : `https://${lead.website}`} target="_blank" rel="noreferrer" className="underline hover:text-white">{lead.website}</a></p>
          </div>
          
          {/* Background Jobs Sync panel */}
          <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 flex items-center gap-6">
            <div className="text-left">
              <p className="text-xs text-slate-400 font-semibold uppercase">Job Queue Runner</p>
              <p className="text-sm font-bold text-white mt-0.5">
                {queueStats?.pendingJobs || 0} Pending Jobs | {queueStats?.pendingFollowups || 0} Followups
              </p>
            </div>
            <button
              onClick={() => runQueueMutation.mutate()}
              disabled={processingQueue || runQueueMutation.isPending}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow flex items-center gap-1.5 disabled:opacity-50 transition-all cursor-pointer"
            >
              {processingQueue ? (
                <>
                  <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                  Processing...
                </>
              ) : (
                <>⚡ Process Queue</>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT 2 COLUMNS: AUDIT REPORTS & OUTREACH FLOW */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* AUDIT REPORTS SECTION */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <div className="flex justify-between items-center border-b pb-4 mb-6">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Website Health Audit</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Automated SEO, Security, Performance (Desktop) parameters evaluation.</p>
                </div>
                <div>
                  {!activeAudit ? (
                    <button
                      onClick={() => queueAuditMutation.mutate()}
                      disabled={queueAuditMutation.isPending}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow disabled:opacity-50 cursor-pointer"
                    >
                      {queueAuditMutation.isPending ? "Queuing..." : "🔍 Run Audit"}
                    </button>
                  ) : activeAudit.status === "PENDING" || activeAudit.status === "IN_PROGRESS" ? (
                    <div className="flex items-center gap-2 text-xs font-medium text-amber-600">
                      <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping"></span>
                      Audit running... Run Background Queue to process.
                    </div>
                  ) : (
                    <button
                      onClick={() => regenerateAuditMutation.mutate(activeAudit.id)}
                      disabled={regenerateAuditMutation.isPending}
                      className="px-3 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      🔄 Re-audit Website
                    </button>
                  )}
                </div>
              </div>

              {!activeAudit && (
                <div className="text-center py-12">
                  <span className="text-4xl">🔍</span>
                  <h3 className="font-semibold text-slate-900 mt-2">No Audits Run Yet</h3>
                  <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                    Trigger a website audit scan to retrieve Lighthouse grades, performance bottlenecks, and generate personalized AI copy.
                  </p>
                </div>
              )}

              {activeAudit && activeAudit.status === "FAILED" && (
                <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 text-sm">
                  <p className="font-bold">Audit execution failed</p>
                  <p className="mt-1">{activeAudit.errorMessage || "Unknown error occurred during crawling."}</p>
                </div>
              )}

              {activeAudit && activeAudit.status === "COMPLETED" && activeAudit.errorMessage && (() => {
                const errMsg = activeAudit.errorMessage || "";
                // Detect error type from stored Google error message
                const isKeyRestricted =
                  errMsg.includes("API_KEY_SERVICE_BLOCKED") ||
                  errMsg.includes("are blocked") ||
                  errMsg.includes("API_KEY_HTTP_REFERRER_BLOCKED") ||
                  errMsg.includes("IP_ADDRESS_BLOCKED") ||
                  errMsg.includes("keyInvalid");
                const isServiceDisabled =
                  !isKeyRestricted && (
                    errMsg.includes("SERVICE_DISABLED") ||
                    errMsg.includes("accessNotConfigured") ||
                    errMsg.includes("has not been used") ||
                    errMsg.includes("is disabled")
                  );
                const activationMatch = errMsg.match(/https:\/\/console\.developers\.google\.com\/apis\/api\/pagespeedonline\.googleapis\.com\/overview\?project=[\w]+/);
                const activationUrl = activationMatch ? activationMatch[0] : "https://console.developers.google.com/apis/library/pagespeedonline.googleapis.com";
                // Extract project number for credentials deep-link
                const projectMatch = errMsg.match(/projects\/(\d+)/);
                const credentialsUrl = projectMatch
                  ? `https://console.cloud.google.com/apis/credentials?project=${projectMatch[1]}`
                  : "https://console.cloud.google.com/apis/credentials";

                return (
                  <div className="border rounded-xl shadow-sm mb-6 overflow-hidden">
                    <div className="bg-amber-500 px-4 py-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-white text-base">⚠️</span>
                        <span className="font-bold text-white text-sm">
                          {isKeyRestricted
                            ? "🔒 API Key Has Restrictions — Using Fallback Scores"
                            : isServiceDisabled
                            ? "PageSpeed Insights API Not Enabled"
                            : "PageSpeed API Error — Using Fallback Scores"}
                        </span>
                      </div>
                      <span className="text-amber-100 text-xs bg-amber-600 px-2 py-0.5 rounded-full">Heuristics Active</span>
                    </div>
                    <div className="bg-amber-50 border-t border-amber-200 p-4 space-y-3">

                      {/* KEY RESTRICTION: API key has API restrictions that block PageSpeed */}
                      {isKeyRestricted && (
                        <div className="bg-white border border-amber-200 rounded-lg p-3 space-y-2">
                          <p className="font-semibold text-amber-900 text-xs uppercase tracking-wide">🔧 Fix Required — Remove API Key Restriction</p>
                          <p className="text-xs text-slate-600">
                            Your API key has <strong>API restrictions</strong> that prevent it from calling PageSpeed Insights.
                            The PageSpeed API is enabled in your Google Cloud project, but your key is not allowed to use it.
                          </p>
                          <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-700">
                            <li>
                              Click{" "}
                              <a
                                href={credentialsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-blue-600 underline hover:text-blue-800"
                              >
                                Open API Key in Google Cloud Credentials ↗
                              </a>
                              {" "}and click your API key to edit it.
                            </li>
                            <li>
                              Scroll to <strong>&quot;API restrictions&quot;</strong> section.
                            </li>
                            <li>
                              Select <strong>&quot;Don&apos;t restrict key&quot;</strong>{" "}
                              <em>(easiest)</em>{" "}
                              — OR — choose &quot;Restrict key&quot; and tick{" "}
                              <strong>PageSpeed Insights API</strong> in the list.
                            </li>
                            <li>
                              Click <strong>Save</strong>, wait ~1 minute, then click{" "}
                              <strong>Re‑audit Website</strong> above.
                            </li>
                          </ol>
                        </div>
                      )}

                      {/* SERVICE DISABLED: API not enabled in the project */}
                      {isServiceDisabled && (
                        <div className="bg-white border border-amber-200 rounded-lg p-3 space-y-2">
                          <p className="font-semibold text-amber-900 text-xs uppercase tracking-wide">🔧 Fix Required — Enable the API</p>
                          <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-700">
                            <li>
                              Click{" "}
                              <a
                                href={activationUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-blue-600 underline hover:text-blue-800"
                              >
                                Enable PageSpeed Insights API ↗
                              </a>{" "}
                              in Google Cloud Console and press <strong>Enable</strong>.
                            </li>
                            <li>
                              Come back and click <strong>Re‑audit Website</strong> above.
                            </li>
                          </ol>
                        </div>
                      )}

                      <details className="text-xs">
                        <summary className="cursor-pointer text-amber-700 font-medium hover:text-amber-900">View raw API error ▾</summary>
                        <pre className="mt-2 font-mono bg-white p-2.5 rounded border border-amber-100 whitespace-pre-wrap text-slate-600 text-[10px] leading-relaxed">
                          {errMsg}
                        </pre>
                      </details>
                    </div>
                  </div>
                );
              })()}

              {auditResults && (
                <div className="space-y-8">
                  {/* Score Gauge row */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 bg-slate-50 rounded-xl p-4">
                    <ScoreCard label="Overall" score={auditResults.overallScore} color="text-indigo-600 border-indigo-200" />
                    <ScoreCard label="SEO" score={auditResults.seoScore} color="text-emerald-600 border-emerald-200" />
                    <ScoreCard label="Performance (Desktop)" score={auditResults.performanceScore} color="text-blue-600 border-blue-200" />
                    <ScoreCard label="Accessibility" score={auditResults.accessibilityScore} color="text-amber-500 border-amber-200" />
                    <ScoreCard label="Security" score={auditResults.securityScore} color="text-rose-600 border-rose-200" />
                  </div>

                  {/* Core crawled metrics */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <MetricValue label="Response Time (TTFB)" value={`${Math.round(auditResults.ttfb || 0)} ms`} status={auditResults.ttfb && auditResults.ttfb < 400 ? "Good" : "Needs work"} />
                    <MetricValue label="Crawled Pages" value={`${auditResults.crawledPages || 1} / ${auditResults.totalPages || 1}`} />
                    <MetricValue label="Broken Links" value={auditResults.brokenLinks ?? 0} isWarning={(auditResults.brokenLinks ?? 0) > 0} />
                    <MetricValue label="HTTPS Enabled" value={auditResults.isHttps ? "Active (Yes)" : "NO SSL"} isWarning={!auditResults.isHttps} />
                  </div>

                  {/* AI Insights & Narrative */}
                  <div className="border-t pt-6">
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                      <span>💡</span> AI Executive Summary &amp; Marketing Insights
                    </h3>
                    <p className="text-sm text-slate-700 mt-2 leading-relaxed bg-blue-50/50 rounded-xl p-4 border border-blue-100">
                      {auditResults.executiveSummary}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-sm">
                      <div className="p-4 border rounded-xl bg-white">
                        <h4 className="font-bold text-slate-900">📉 Revenue &amp; Business Impact</h4>
                        <p className="text-slate-600 mt-1 leading-relaxed text-xs">{auditResults.businessImpact}</p>
                      </div>
                      <div className="p-4 border rounded-xl bg-white">
                        <h4 className="font-bold text-slate-900">🔒 Trust &amp; Browser Safety</h4>
                        <p className="text-slate-600 mt-1 leading-relaxed text-xs">{auditResults.trustImpact}</p>
                      </div>
                      <div className="p-4 border rounded-xl bg-white">
                        <h4 className="font-bold text-slate-900">🚀 Search Engine Indexing</h4>
                        <p className="text-slate-600 mt-1 leading-relaxed text-xs">{auditResults.seoImpact}</p>
                      </div>
                      <div className="p-4 border rounded-xl bg-white">
                        <h4 className="font-bold text-slate-900">🎯 Customer Conversions</h4>
                        <p className="text-slate-600 mt-1 leading-relaxed text-xs">{auditResults.conversionImpact}</p>
                      </div>
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div className="border-t pt-6">
                    <h3 className="text-base font-bold text-slate-900 mb-2">🎯 Key Actionable Recommendations</h3>
                    <ul className="space-y-2">
                      {auditResults.recommendations?.split("\n").filter((r: string) => r.trim()).map((rec: string, index: number) => (
                        <li key={index} className="flex gap-2 text-sm text-slate-700">
                          <span className="text-indigo-600 font-bold">•</span>
                          <span>{rec.replace(/^[-•]\s*/, "")}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Evidence Images */}
                  {auditEvidence.length > 0 && (
                    <div className="border-t pt-6">
                      <h3 className="text-base font-bold text-slate-900 mb-4">🖥️ Page Audit Screen Previews</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {auditEvidence.filter((e: any) => e.type.startsWith("SCREENSHOT_")).map((evidence: any) => {
                          const isMobile = evidence.type.includes("MOBILE");
                          // Compute static absolute URL dynamically from configured backend API URL
                          const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api";
                          const backendUrl = apiBase.replace(/\/api$/, "");
                          const imageUrl = `${backendUrl}${evidence.filePath}`;
                          return (
                            <div key={evidence.id} className="border rounded-xl p-3 bg-slate-50 flex flex-col items-center">
                              <p className="text-xs font-semibold text-slate-600 mb-2">{evidence.title}</p>
                              <div className={`border rounded-lg overflow-hidden bg-white shadow-inner flex items-center justify-center ${isMobile ? "w-[180px] h-[320px]" : "w-full aspect-[4/3] max-h-[240px]"}`}>
                                <img src={imageUrl} alt={evidence.title} className="max-w-full max-h-full object-contain" />
                              </div>
                              <p className="text-2xs text-slate-500 mt-2 text-center">{evidence.description}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* OUTREACH & EMAIL HUB */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="border-b px-6 pt-5 pb-0 bg-slate-50">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Outreach &amp; Client Communication</h2>
                
                {/* Navigation tabs */}
                <div className="flex gap-4">
                  <button
                    onClick={() => setActiveTab("email")}
                    className={`pb-3 text-sm font-semibold transition-all border-b-2 cursor-pointer ${activeTab === "email" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-900"}`}
                  >
                    📧 Cold Outreach Draft
                  </button>
                  <button
                    onClick={() => setActiveTab("followups")}
                    className={`pb-3 text-sm font-semibold transition-all border-b-2 cursor-pointer ${activeTab === "followups" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-900"}`}
                  >
                    ⏳ Follow-up Sequences
                  </button>
                  <button
                    onClick={() => setActiveTab("replies")}
                    className={`pb-3 text-sm font-semibold transition-all border-b-2 cursor-pointer ${activeTab === "replies" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-900"}`}
                  >
                    💬 Reply logs
                  </button>
                </div>
              </div>

              <div className="p-6">
                {/* TAB 1: COLD OUTREACH */}
                {activeTab === "email" && (
                  <div className="space-y-4">
                    {!outreachEmail ? (
                      <div className="text-center py-8">
                        <p className="text-sm text-slate-500">
                          Outreach email draft will be generated automatically as soon as the Website Audit is complete.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {/* Email Card Frame */}
                        <div className="border border-slate-200 rounded-xl bg-slate-50 shadow-inner overflow-hidden">
                          <div className="border-b px-4 py-3 bg-white text-xs space-y-1 text-slate-600">
                            <p><strong>To:</strong> {lead.email}</p>
                            <p><strong>Subject:</strong> {outreachEmail.subject}</p>
                            <p><strong>Preview:</strong> {outreachEmail.preview}</p>
                          </div>
                          <div className="p-5 font-mono text-xs text-slate-800 bg-white whitespace-pre-line leading-relaxed min-h-[200px]">
                            {outreachEmail.body}
                            
                            {"\n\n"}
                            {outreachEmail.cta}
                          </div>
                        </div>

                        {/* Sending status */}
                        <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                          <div>
                            <p><strong>Outbox Status:</strong> <span className="font-semibold uppercase text-slate-700">{outreachEmail.status}</span></p>
                            {outreachEmail.sentAt && <p className="text-slate-500 mt-0.5">Sent at: {formatDateTime(outreachEmail.sentAt)}</p>}
                          </div>
                          {outreachEmail.status !== "SENT" && outreachEmail.status !== "QUEUED" && (
                            <button
                              onClick={() => sendEmailMutation.mutate(outreachEmail.id)}
                              disabled={sendEmailMutation.isPending}
                              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow disabled:opacity-50 cursor-pointer"
                            >
                              {sendEmailMutation.isPending ? "Sending..." : "📧 Send Email"}
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 2: FOLLOW-UP LIST */}
                {activeTab === "followups" && (
                  <div className="space-y-4">
                    <p className="text-xs text-slate-500 mb-2">
                      Outreach is configured to automatically issue follow-up prompts if the prospect does not reply within target windows. For demonstration purposes, Followups are scheduled in <strong>2-minute</strong> and <strong>5-minute</strong> windows.
                    </p>

                    {lead.followUps?.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-sm text-slate-500">No scheduled follow-up outreach found. Follow-ups are scheduled automatically when the Cold Outreach email status transitions to SENT.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {lead.followUps?.map((f: any) => (
                          <div key={f.id} className="border rounded-xl p-4 bg-slate-50 flex items-center justify-between text-xs transition-all hover:bg-slate-100">
                            <div>
                              <p className="font-bold text-slate-900">Follow-up Sequence (Delay: {f.daysAfter === 3 ? "2 min" : "5 min"})</p>
                              <p className="text-slate-500 mt-1">Scheduled Date: {formatDateTime(f.scheduledFor)}</p>
                              {f.sentAt && <p className="text-emerald-600 font-medium mt-0.5">Dispatched: {formatDateTime(f.sentAt)}</p>}
                            </div>
                            <span className={`px-2.5 py-1 rounded-full font-semibold ${
                              f.status === "PENDING" ? "bg-amber-100 text-amber-800" :
                              f.status === "SENT" ? "bg-emerald-100 text-emerald-800" :
                              f.status === "CANCELLED" ? "bg-slate-200 text-slate-600" : "bg-slate-100"
                            }`}>
                              {f.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 3: REPLIES */}
                {activeTab === "replies" && (
                  <div className="space-y-4">
                    {/* Simulator controls */}
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
                      <h3 className="font-bold text-blue-900 text-sm mb-1">Pipeline simulator: Mock Client Response</h3>
                      <p className="text-2xs text-blue-800 mb-3">Simulate an email reply to test automated followup cancellations.</p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => simulateReplyMutation.mutate("INTERESTED")}
                          disabled={simulateReplyMutation.isPending}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow disabled:opacity-50 cursor-pointer"
                        >
                          👍 Client Interested
                        </button>
                        <button
                          onClick={() => simulateReplyMutation.mutate("NOT_INTERESTED")}
                          disabled={simulateReplyMutation.isPending}
                          className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold shadow disabled:opacity-50 cursor-pointer"
                        >
                          👎 Client Uninterested
                        </button>
                      </div>
                    </div>

                    {lead.replies?.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-sm text-slate-500">No client replies logged yet.</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {lead.replies?.map((reply: any) => (
                          <div key={reply.id} className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm text-xs">
                            <div className="flex justify-between items-start border-b pb-2 mb-2">
                              <div>
                                <p><strong>From:</strong> {reply.fromEmail}</p>
                                <p className="text-slate-500">Subject: {reply.subject}</p>
                              </div>
                              <div className="text-right">
                                <span className={`px-2.5 py-0.5 rounded-full font-bold text-3xs ${
                                  reply.classification === "INTERESTED" ? "bg-emerald-100 text-emerald-800" :
                                  reply.classification === "NOT_INTERESTED" ? "bg-rose-100 text-rose-800" : "bg-slate-100 text-slate-700"
                                }`}>
                                  {reply.classification}
                                </span>
                                <p className="text-4xs text-slate-400 mt-1">{formatDateTime(reply.receivedAt)}</p>
                              </div>
                            </div>
                            <p className="text-slate-700 font-mono bg-slate-50 p-2.5 rounded-lg border leading-relaxed whitespace-pre-wrap">{reply.body}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* SIDEBAR: CONTACT DETAILS & PIPELINE LOGS */}
          <div className="space-y-8">
            
            {/* Contact Card */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <h2 className="text-base font-bold text-slate-900 mb-4 border-b pb-2">Client Profile</h2>
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-4xs font-bold uppercase tracking-wider text-slate-400">Email Address</label>
                  <p className="font-semibold text-slate-800 mt-0.5 break-all">{lead.email}</p>
                </div>
                {lead.phone && (
                  <div>
                    <label className="block text-4xs font-bold uppercase tracking-wider text-slate-400">Phone</label>
                    <p className="font-semibold text-slate-800 mt-0.5">{lead.phone}</p>
                  </div>
                )}
                {lead.industry && (
                  <div>
                    <label className="block text-4xs font-bold uppercase tracking-wider text-slate-400">Industry</label>
                    <p className="font-semibold text-slate-800 mt-0.5">{lead.industry}</p>
                  </div>
                )}
                {lead.country && (
                  <div>
                    <label className="block text-4xs font-bold uppercase tracking-wider text-slate-400">Country</label>
                    <p className="font-semibold text-slate-800 mt-0.5">{lead.country}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Notes Section */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <h2 className="text-base font-bold text-slate-900 mb-2">Internal Notes</h2>
              <p className="text-xs text-slate-600 leading-relaxed italic">
                {lead.notes || "No internal notes recorded."}
              </p>
            </div>

            {/* Pipeline Logs */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <h2 className="text-base font-bold text-slate-900 mb-4 border-b pb-2">Lead Activity</h2>
              <div className="space-y-4 text-2xs text-slate-600">
                <div className="flex justify-between items-start">
                  <span>Created</span>
                  <span className="font-medium">{formatDateTime(lead.createdAt)}</span>
                </div>
                {lead.lastContactedAt && (
                  <div className="flex justify-between items-start">
                    <span>Last Outreach Contact</span>
                    <span className="font-medium text-indigo-600">{formatDateTime(lead.lastContactedAt)}</span>
                  </div>
                )}
                {lead.lastRepliedAt && (
                  <div className="flex justify-between items-start">
                    <span>Last Client Reply</span>
                    <span className="font-medium text-emerald-600">{formatDateTime(lead.lastRepliedAt)}</span>
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}

// Small UI Component Helpers
function ScoreCard({ label, score, color }: { label: string; score: number; color: string }) {
  return (
    <div className={`flex flex-col items-center justify-center p-3 bg-white border rounded-xl shadow-xs text-center`}>
      <p className="text-4xs uppercase tracking-wider font-bold text-slate-500 mb-1">{label}</p>
      <div className={`h-11 w-11 rounded-full border-3 flex items-center justify-center font-bold text-sm ${color}`}>
        {score}
      </div>
    </div>
  );
}

function MetricValue({ label, value, status, isWarning = false }: { label: string; value: string | number; status?: string; isWarning?: boolean }) {
  return (
    <div className="p-3 border rounded-xl bg-white text-xs">
      <p className="text-4xs uppercase tracking-wider font-bold text-slate-400">{label}</p>
      <p className={`font-bold mt-1 text-sm ${isWarning ? "text-red-600" : "text-slate-800"}`}>
        {value}
      </p>
      {status && (
        <span className={`inline-block text-4xs font-semibold uppercase mt-0.5 ${status === "Good" ? "text-emerald-600" : "text-amber-500"}`}>
          {status}
        </span>
      )}
    </div>
  );
}
