export type AuthResponse = {
    user: {
      id: number;
      email: string;
      created_at: string;
    };
    token: string;
  };
  
  export type Application = {
    id: number;
    user_id: number;
    company: string;
    role: string;
    status: "applied" | "interviewing" | "offer" | "rejected" | "ghosted";
    applied_date: string | null;
    notes: string | null;
    created_at: string;
  };

  export type ApplicationsStats = {
    total: number;
    byStatus: {
      status: "applied" | "interviewing" | "offer" | "rejected" | "ghosted";
      count: number;
    }[];
  };