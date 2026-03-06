import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getApplications,
  createApplication,
  deleteApplication,
  updateApplicationStatus,
  updateApplication,
  getApplicationsStats,
} from "../api/applications";
import type { Application, ApplicationsStats } from "../types";

function DashboardPage() {
  const navigate = useNavigate();

  const user = localStorage.getItem("user");
  const parsedUser = user ? JSON.parse(user) : null;

  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("applied");
  const [appliedDate, setAppliedDate] = useState("");
  const [notes, setNotes] = useState("");
  const [creating, setCreating] = useState(false);
  const [statusFilter, setStatusFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editCompany, setEditCompany] = useState("");
  const [editRole, setEditRole] = useState("");
  const [editStatus, setEditStatus] = useState("applied");
  const [editAppliedDate, setEditAppliedDate] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [stats, setStats] = useState<ApplicationsStats | null>(null);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  }

  async function loadApplications() {
    try {
      const data = await getApplications({
        status: statusFilter || undefined,
        q: searchQuery || undefined,
      });
      setApplications(data);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadApplications();
    loadStats();
  }, [statusFilter, searchQuery]);

  async function handleCreateApplication(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setCreating(true);

    try {
      const newApplication = await createApplication({
        company,
        role,
        status,
        applied_date: appliedDate,
        notes,
      });

      setApplications((prev) => [newApplication, ...prev]);
      loadStats();
      
      setCompany("");
      setRole("");
      setStatus("applied");
      setAppliedDate("");
      setNotes("");
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong");
      }
    } finally {
      setCreating(false);
    }
  }

  function startEditing(app: Application) {
    setEditingId(app.id);
    setEditCompany(app.company);
    setEditRole(app.role);
    setEditStatus(app.status);
    setEditAppliedDate(app.applied_date ? app.applied_date.split("T")[0] : "");
    setEditNotes(app.notes || "");
  }
  
  function cancelEditing() {
    setEditingId(null);
    setEditCompany("");
    setEditRole("");
    setEditStatus("applied");
    setEditAppliedDate("");
    setEditNotes("");
  }
  
  async function handleUpdateApplication(id: number) {
    try {
      const updated = await updateApplication(id, {
        company: editCompany,
        role: editRole,
        status: editStatus,
        applied_date: editAppliedDate,
        notes: editNotes,
      });
  
      setApplications((prev) =>
        prev.map((app) => (app.id === id ? updated : app))
      );
      loadStats();
  
      cancelEditing();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong");
      }
    }
  }

  async function loadStats() {
    try {
      const data = await getApplicationsStats();
      setStats(data);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong");
      }
    }
  }

  return (
    <div style={{ padding: "2rem" }}>
      <h1>Dashboard</h1>

      {parsedUser ? (
        <>
          <p>Welcome, {parsedUser.email}</p>
          <button onClick={handleLogout}>Logout</button>
        </>
      ) : (
        <p>No user logged in</p>
      )}

<div style={{ marginTop: "2rem", marginBottom: "2rem" }}>
        <h2>Overview</h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "1rem",
          }}
        >
          <div
            style={{
              border: "1px solid #ccc",
              borderRadius: "8px",
              padding: "1rem",
            }}
          >
            <h3>Total Applications</h3>
            <p style={{ fontSize: "2rem", fontWeight: 700, margin: 0 }}>
              {stats?.total ?? 0}
            </p>
          </div>

          <div
            style={{
              border: "1px solid #ccc",
              borderRadius: "8px",
              padding: "1rem",
            }}
          >
            <h3>Applied</h3>
            <p style={{ fontSize: "2rem", fontWeight: 700, margin: 0 }}>
              {stats?.byStatus.find((item) => item.status === "applied")?.count ?? 0}
            </p>
          </div>

          <div
            style={{
              border: "1px solid #ccc",
              borderRadius: "8px",
              padding: "1rem",
            }}
          >
            <h3>Interviewing</h3>
            <p style={{ fontSize: "2rem", fontWeight: 700, margin: 0 }}>
              {stats?.byStatus.find((item) => item.status === "interviewing")?.count ?? 0}
            </p>
          </div>

          <div
            style={{
              border: "1px solid #ccc",
              borderRadius: "8px",
              padding: "1rem",
            }}
          >
            <h3>Offers</h3>
            <p style={{ fontSize: "2rem", fontWeight: 700, margin: 0 }}>
              {stats?.byStatus.find((item) => item.status === "offer")?.count ?? 0}
            </p>
          </div>

          <div
            style={{
              border: "1px solid #ccc",
              borderRadius: "8px",
              padding: "1rem",
            }}
          >
            <h3>Rejected</h3>
            <p style={{ fontSize: "2rem", fontWeight: 700, margin: 0 }}>
              {stats?.byStatus.find((item) => item.status === "rejected")?.count ?? 0}
            </p>
          </div>

          <div
            style={{
              border: "1px solid #ccc",
              borderRadius: "8px",
              padding: "1rem",
            }}
          >
            <h3>Ghosted</h3>
            <p style={{ fontSize: "2rem", fontWeight: 700, margin: 0 }}>
              {stats?.byStatus.find((item) => item.status === "ghosted")?.count ?? 0}
            </p>
          </div>
        </div>
      </div>

      <hr style={{ margin: "2rem 0" }} />

      <h2>Add Application</h2>

      <form
        onSubmit={handleCreateApplication}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
          maxWidth: "500px",
          marginBottom: "2rem",
        }}
      >
        <input
          type="text"
          placeholder="Company"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Role"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          required
        />

        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="applied">applied</option>
          <option value="interviewing">interviewing</option>
          <option value="offer">offer</option>
          <option value="rejected">rejected</option>
          <option value="ghosted">ghosted</option>
        </select>

        <input
          type="date"
          value={appliedDate}
          onChange={(e) => setAppliedDate(e.target.value)}
        />

        <textarea
          placeholder="Notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={4}
        />

        <button type="submit" disabled={creating}>
          {creating ? "Creating..." : "Add Application"}
        </button>
      </form>

      <h2>Your Applications</h2>

      {loading && <p>Loading applications...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && applications.length === 0 && <p>No applications yet.</p>}
        
      <div
        style={{
            display: "flex",
            gap: "1rem",
            marginBottom: "1.5rem",
            alignItems: "center",
            flexWrap: "wrap",
        }}
        >
        <input
            type="text"
            placeholder="Search company or role"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
        />

        <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
        >
            <option value="">All statuses</option>
            <option value="applied">applied</option>
            <option value="interviewing">interviewing</option>
            <option value="offer">offer</option>
            <option value="rejected">rejected</option>
            <option value="ghosted">ghosted</option>
        </select>
        </div>
      <ul style={{ padding: 0, listStyle: "none" }}>
        {applications.map((app) => (
            <li
            key={app.id}
            style={{
                border: "1px solid #ccc",
                borderRadius: "8px",
                padding: "1rem",
                marginBottom: "1rem",
            }}
            >
            {editingId === app.id ? (
                <>
                <input
                    type="text"
                    value={editCompany}
                    onChange={(e) => setEditCompany(e.target.value)}
                    placeholder="Company"
                />

                <input
                    type="text"
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value)}
                    placeholder="Role"
                />

                <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                >
                    <option value="applied">applied</option>
                    <option value="interviewing">interviewing</option>
                    <option value="offer">offer</option>
                    <option value="rejected">rejected</option>
                    <option value="ghosted">ghosted</option>
                </select>

                <input
                    type="date"
                    value={editAppliedDate}
                    onChange={(e) => setEditAppliedDate(e.target.value)}
                />

                <textarea
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    rows={3}
                />

                <div style={{ marginTop: "0.5rem", display: "flex", gap: "0.5rem" }}>
                    <button onClick={() => handleUpdateApplication(app.id)}>Save</button>
                    <button onClick={cancelEditing}>Cancel</button>
                </div>
                </>
            ) : (
                <>
                <h3>
                    {app.company} — {app.role}
                </h3>

                <label>
                    Status:{" "}
                    <select
                    value={app.status}
                    onChange={(e) => handleStatusChange(app.id, e.target.value)}
                    >
                    <option value="applied">applied</option>
                    <option value="interviewing">interviewing</option>
                    <option value="offer">offer</option>
                    <option value="rejected">rejected</option>
                    <option value="ghosted">ghosted</option>
                    </select>
                </label>

                <p>
                    Applied Date:{" "}
                    {app.applied_date
                    ? new Date(app.applied_date).toLocaleDateString()
                    : "N/A"}
                </p>

                <p>Notes: {app.notes || "None"}</p>

                <div style={{ marginTop: "0.5rem", display: "flex", gap: "0.5rem" }}>
                    <button onClick={() => startEditing(app)}>Edit</button>
                    <button onClick={() => handleDeleteApplication(app.id)}>Delete</button>
                </div>
                </>
            )}
            </li>
        ))}
        </ul>
    </div>
  );

  async function handleDeleteApplication(id: number) {
    try {
      await deleteApplication(id);
      setApplications((prev) => prev.filter((app) => app.id !== id));
      loadStats();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong");
      }
    }
  }
  
  async function handleStatusChange(id: number, status: string) {
    try {
      const updated = await updateApplicationStatus(id, status);
  
      setApplications((prev) =>
        prev.map((app) => (app.id === id ? updated : app))
      );
      loadStats();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong");
      }
    }
  }
}

export default DashboardPage;