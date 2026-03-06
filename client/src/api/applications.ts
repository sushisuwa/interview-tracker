import type { Application, ApplicationsStats } from "../types";

const API_BASE = `${import.meta.env.VITE_API_BASE_URL}/api/applications`;

function getAuthHeaders() {
  const token = localStorage.getItem("token");

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export async function getApplications(filters?: {
    status?: string;
    q?: string;
  }): Promise<Application[]> {
    const params = new URLSearchParams();
  
    if (filters?.status) {
      params.set("status", filters.status);
    }
  
    if (filters?.q) {
      params.set("q", filters.q);
    }
  
    const queryString = params.toString();
    const url = queryString ? `${API_BASE}?${queryString}` : API_BASE;
  
    const response = await fetch(url, {
      headers: getAuthHeaders(),
    });
  
    const data = await response.json();
  
    if (!response.ok) {
      throw new Error(data.error || "Failed to fetch applications");
    }
  
    return data;
}

export async function createApplication(input: {
  company: string;
  role: string;
  status: string;
  applied_date: string;
  notes: string;
}): Promise<Application> {
  const response = await fetch(API_BASE, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(input),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to create application");
  }

  return data;
}

export async function deleteApplication(id: number): Promise<void> {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to delete application");
  }
}

export async function updateApplicationStatus(
  id: number,
  status: string
): Promise<Application> {
  const response = await fetch(`${API_BASE}/${id}/status`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify({ status }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to update status");
  }

  return data;
}

export async function updateApplication(
    id: number,
    input: {
      company: string;
      role: string;
      status: string;
      applied_date: string;
      notes: string;
    }
  ): Promise<Application> {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    });
  
    const data = await response.json();
  
    if (!response.ok) {
      throw new Error(data.error || "Failed to update application");
    }
  
    return data;
  }

  export async function getApplicationsStats(): Promise<ApplicationsStats> {
    const response = await fetch(`${API_BASE}/stats`, {
      headers: getAuthHeaders(),
    });
  
    const data = await response.json();
  
    if (!response.ok) {
      throw new Error(data.error || "Failed to fetch stats");
    }
  
    return data;
  }