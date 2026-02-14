import {
  Client,
  SyncRun,
  Alert,
  ReconciliationItem,
  VarianceItem,
  Summary,
  UploadHistory,
} from "./types";
import { mockData } from "./mockData";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// New sandbox types
export interface SandboxProfile {
  profile_id: string;
  profile_name: string;
  created_at: string;
  upload_count: number;
  transaction_count: number;
}

export interface SandboxSummary {
  total_transactions: number;
  total_income: number;
  total_expenses: number;
  net_amount: number;
  by_category: Record<string, number>;
  matched_count: number;
  unmatched_count: number;
}

export interface SandboxTransaction {
  date: string;
  description: string;
  bank_amount: number;
  ledger_account: string;
  ledger_amount: number;
  variance: number;
  matched: boolean;
}

export interface SandboxUpload {
  filename: string;
  upload_date: string;
  row_count: number;
}

class APIClient {
  private useMockData = false; // DEFAULT TO FALSE - use real backend

  async checkHealth(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/health`, {
        method: "GET",
        signal: AbortSignal.timeout(3000),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    if (typeof window !== "undefined" && localStorage.getItem("demoMode") === "true") {
      return this.getMockData(endpoint);
    }

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options?.headers,
        },
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.warn(`API request failed:`, error);
      throw error; // Don't fallback automatically
    }
  }

  private getMockData<T>(endpoint: string): T {
    const path = endpoint.split("?")[0];
    switch (path) {
      case "/clients": return mockData.clients as T;
      case "/runs": return mockData.runs as T;
      case "/alerts": return mockData.alerts as T;
      case "/reconciliation": return mockData.reconciliation as T;
      case "/variance": return mockData.variance as T;
      case "/summary": return mockData.summary as T;
      case "/uploads": return mockData.uploads as T;
      default: return [] as T;
    }
  }

  // ========== EXISTING ENDPOINTS ==========
  
  async getClients(): Promise<Client[]> {
    return this.request<Client[]>("/clients");
  }

  async createClient(data: { name: string; realm_id?: string }): Promise<Client> {
    return this.request<Client>("/clients", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getRuns(clientId?: string): Promise<SyncRun[]> {
    const query = clientId ? `?client_id=${clientId}` : "";
    return this.request<SyncRun[]>(`/runs${query}`);
  }

  async getAlerts(clientId?: string, runId?: string): Promise<Alert[]> {
    const params = new URLSearchParams();
    if (clientId) params.append("client_id", clientId);
    if (runId) params.append("run_id", runId);
    const query = params.toString() ? `?${params.toString()}` : "";
    return this.request<Alert[]>(`/alerts${query}`);
  }

  async getReconciliation(clientId?: string, runId?: string): Promise<ReconciliationItem[]> {
    const params = new URLSearchParams();
    if (clientId) params.append("client_id", clientId);
    if (runId) params.append("run_id", runId);
    const query = params.toString() ? `?${params.toString()}` : "";
    return this.request<ReconciliationItem[]>(`/reconciliation${query}`);
  }

  async getVariance(clientId?: string, runId?: string): Promise<VarianceItem[]> {
    const params = new URLSearchParams();
    if (clientId) params.append("client_id", clientId);
    if (runId) params.append("run_id", runId);
    const query = params.toString() ? `?${params.toString()}` : "";
    return this.request<VarianceItem[]>(`/variance${query}`);
  }

  async getSummary(clientId?: string, runId?: string): Promise<Summary> {
    const params = new URLSearchParams();
    if (clientId) params.append("client_id", clientId);
    if (runId) params.append("run_id", runId);
    const query = params.toString() ? `?${params.toString()}` : "";
    return this.request<Summary>(`/summary${query}`);
  }

  async uploadBankCSV(clientId: string, file: File): Promise<UploadHistory> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("client_id", clientId);

    const response = await fetch(`${API_BASE_URL}/uploads/bank`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Upload failed");
    }

    return await response.json();
  }

  async getUploads(clientId?: string): Promise<UploadHistory[]> {
    const query = clientId ? `?client_id=${clientId}` : "";
    return this.request<UploadHistory[]>(`/uploads${query}`);
  }

  async deleteUpload(uploadId: number): Promise<void> {
    await fetch(`${API_BASE_URL}/uploads/${uploadId}`, {
      method: "DELETE",
    });
  }

  // ========== NEW SANDBOX ENDPOINTS ==========

  async createSandboxProfile(profileName: string): Promise<SandboxProfile> {
    return this.request<SandboxProfile>("/sandbox/profiles/create", {
      method: "POST",
      body: JSON.stringify({ profile_name: profileName }),
    });
  }

  async getSandboxProfiles(): Promise<{ profiles: SandboxProfile[] }> {
    return this.request<{ profiles: SandboxProfile[] }>("/sandbox/profiles");
  }

  async getSandboxProfile(profileId: string): Promise<SandboxProfile> {
    return this.request<SandboxProfile>(`/sandbox/profiles/${profileId}`);
  }

  async deleteSandboxProfile(profileId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/sandbox/profiles/${profileId}`, {
      method: "DELETE",
    });
  }

  async uploadSandboxCSV(profileId: string, file: File): Promise<{ message: string; transactions_processed: number }> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${API_BASE_URL}/sandbox/profiles/${profileId}/upload`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Upload failed");
    }

    return await response.json();
  }

  async getSandboxUploads(profileId: string): Promise<{ files: SandboxUpload[] }> {
    return this.request<{ files: SandboxUpload[] }>(`/sandbox/profiles/${profileId}/uploads`);
  }

  async getSandboxLedger(profileId: string): Promise<{ transactions: SandboxTransaction[] }> {
    return this.request<{ transactions: SandboxTransaction[] }>(`/sandbox/profiles/${profileId}/ledger`);
  }

  async getSandboxSummary(profileId: string): Promise<SandboxSummary> {
    return this.request<SandboxSummary>(`/sandbox/profiles/${profileId}/summary`);
  }

  // ========== DEMO MODE ==========

  setDemoMode(enabled: boolean) {
    this.useMockData = enabled;
    if (typeof window !== "undefined") {
      localStorage.setItem("demoMode", enabled.toString());
    }
  }

  isDemoMode(): boolean {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("demoMode") === "true";
  }
}

export const apiClient = new APIClient();
