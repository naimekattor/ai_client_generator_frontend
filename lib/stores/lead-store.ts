import { create } from "zustand";

export interface Lead {
  id: string;
  companyName: string;
  website: string;
  email: string;
  phone?: string;
  industry?: string;
  country?: string;
  notes?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface LeadState {
  leads: Lead[];
  selectedLead: Lead | null;
  totalLeads: number;
  currentPage: number;
  pageSize: number;
  filter: {
    status?: string;
    search?: string;
  };

  // Actions
  setLeads: (leads: Lead[]) => void;
  addLead: (lead: Lead) => void;
  updateLead: (id: string, lead: Partial<Lead>) => void;
  removeLead: (id: string) => void;
  setSelectedLead: (lead: Lead | null) => void;
  setTotalLeads: (total: number) => void;
  setCurrentPage: (page: number) => void;
  setFilter: (filter: Partial<LeadState["filter"]>) => void;
}

export const useLeadStore = create<LeadState>((set) => ({
  leads: [],
  selectedLead: null,
  totalLeads: 0,
  currentPage: 1,
  pageSize: 10,
  filter: {},

  setLeads: (leads) => set({ leads }),
  addLead: (lead) => set((state) => ({ leads: [lead, ...state.leads] })),
  updateLead: (id, leadUpdate) =>
    set((state) => ({
      leads: state.leads.map((lead) =>
        lead.id === id ? { ...lead, ...leadUpdate } : lead
      ),
      selectedLead:
        state.selectedLead?.id === id
          ? { ...state.selectedLead, ...leadUpdate }
          : state.selectedLead,
    })),
  removeLead: (id) =>
    set((state) => ({
      leads: state.leads.filter((lead) => lead.id !== id),
    })),
  setSelectedLead: (lead) => set({ selectedLead: lead }),
  setTotalLeads: (total) => set({ totalLeads: total }),
  setCurrentPage: (page) => set({ currentPage: page }),
  setFilter: (filter) =>
    set((state) => ({
      filter: { ...state.filter, ...filter },
      currentPage: 1,
    })),
}));
