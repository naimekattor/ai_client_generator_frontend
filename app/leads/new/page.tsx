"use client";

import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { leadsApi } from "@/lib/api-client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";

interface LeadFormInputs {
  companyName: string;
  website: string;
  email: string;
  phone?: string;
  industry?: string;
  country?: string;
  notes?: string;
}

export default function NewLeadPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LeadFormInputs>({
    defaultValues: {
      companyName: "",
      website: "",
      email: "",
      phone: "",
      industry: "",
      country: "",
      notes: "",
    },
  });

  const createLeadMutation = useMutation({
    mutationFn: async (data: LeadFormInputs) => {
      const response = await leadsApi.create(data);
      return response.data;
    },
    onSuccess: (newLead) => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      router.push(`/leads/${newLead.id}`);
    },
    onError: (error: any) => {
      const serverError = error.response?.data?.error || error.message || "Failed to create lead";
      setErrorMessage(serverError);
    },
  });

  const onSubmit = (data: LeadFormInputs) => {
    setErrorMessage(null);
    
    let formattedWebsite = data.website.trim();
    if (formattedWebsite && !/^https?:\/\//i.test(formattedWebsite)) {
      formattedWebsite = `https://${formattedWebsite}`;
    }
    
    createLeadMutation.mutate({
      ...data,
      website: formattedWebsite,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link href="/leads" className="text-sm font-medium text-blue-600 hover:text-blue-500 hover:underline flex items-center gap-1">
            ← Back to Leads
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-md border border-slate-100 overflow-hidden">
          <div className="px-6 py-5 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
            <h1 className="text-2xl font-bold">Add New Lead</h1>
            <p className="text-blue-100 text-sm mt-1">Create a new prospect for automated website audits and cold outreach.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
            {errorMessage && (
              <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded text-sm text-red-700">
                <span className="font-semibold">Error:</span> {errorMessage}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="col-span-1 md:col-span-2">
                <label htmlFor="companyName" className="block text-sm font-medium text-slate-700">
                  Company Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="companyName"
                  placeholder="e.g. Acme Corporation"
                  className={`mt-1 block w-full rounded-md border px-3 py-2 text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.companyName ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-slate-300"
                  }`}
                  {...register("companyName", { required: "Company name is required" })}
                />
                {errors.companyName && (
                  <p className="mt-1 text-xs text-red-600">{errors.companyName.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="website" className="block text-sm font-medium text-slate-700">
                  Website URL <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="website"
                  placeholder="e.g. acme.com"
                  className={`mt-1 block w-full rounded-md border px-3 py-2 text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.website ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-slate-300"
                  }`}
                  {...register("website", {
                    required: "Website URL is required",
                    pattern: {
                      value: /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/i,
                      message: "Please enter a valid domain name or URL"
                    }
                  })}
                />
                {errors.website && (
                  <p className="mt-1 text-xs text-red-600">{errors.website.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                  Contact Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  placeholder="e.g. hello@acme.com"
                  className={`mt-1 block w-full rounded-md border px-3 py-2 text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.email ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-slate-300"
                  }`}
                  {...register("email", {
                    required: "Contact email is required",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Please enter a valid email address"
                    }
                  })}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-slate-700">
                  Phone Number
                </label>
                <input
                  type="text"
                  id="phone"
                  placeholder="e.g. +1 (555) 123-4567"
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  {...register("phone")}
                />
              </div>

              <div>
                <label htmlFor="industry" className="block text-sm font-medium text-slate-700">
                  Industry
                </label>
                <input
                  type="text"
                  id="industry"
                  placeholder="e.g. E-commerce, SaaS"
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  {...register("industry")}
                />
              </div>

              <div className="col-span-1 md:col-span-2">
                <label htmlFor="country" className="block text-sm font-medium text-slate-700">
                  Country
                </label>
                <input
                  type="text"
                  id="country"
                  placeholder="e.g. United States, Germany"
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  {...register("country")}
                />
              </div>

              <div className="col-span-1 md:col-span-2">
                <label htmlFor="notes" className="block text-sm font-medium text-slate-700">
                  Additional Notes
                </label>
                <textarea
                  id="notes"
                  rows={4}
                  placeholder="Add any specific context, lead acquisition details, or custom observations..."
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  {...register("notes")}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Link
                href="/leads"
                className="px-4 py-2 border border-slate-300 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={createLeadMutation.isPending}
                className="px-5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-md text-sm font-medium shadow focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {createLeadMutation.isPending ? "Creating..." : "Save Lead"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
