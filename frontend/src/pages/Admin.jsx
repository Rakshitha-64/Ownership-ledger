import { useCallback, useEffect, useState } from "react";
import api, { errorText } from "../api";

const CARDS = [
  {
    key: "users",
    label: "Registered Users",
    icon: "👥",
    color: "primary",
  },
  {
    key: "assets",
    label: "Uploaded Assets",
    icon: "📁",
    color: "info",
  },
  {
    key: "registrations",
    label: "Blockchain Registrations",
    icon: "⛓️",
    color: "success",
  },
  {
    key: "transfers",
    label: "Ownership Transfers",
    icon: "🔄",
    color: "warning",
  },
  {
    key: "exact_duplicates",
    label: "Exact Duplicates Blocked",
    icon: "🛡️",
    color: "danger",
  },
  {
    key: "potentially_similar",
    label: "Potentially Similar Assets",
    icon: "🔍",
    color: "warning",
  },
  {
    key: "verifications",
    label: "Verifications Run",
    icon: "✅",
    color: "primary",
  },
];

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleString();
}

export default function Admin() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/dashboard");
      setData(response.data);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="card p-5 text-center">
        <div className="spinner-border text-primary mx-auto mb-3" />
        <h5>Loading Admin Dashboard...</h5>
        <p className="text-muted mb-0">
          Fetching platform statistics.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card p-4">
        <div className="alert alert-danger mb-3">
          <strong>Unable to load dashboard</strong>
          <p className="mb-0 mt-2">{error}</p>
        </div>

        <button
          className="btn btn-primary align-self-start"
          onClick={loadDashboard}
        >
          Try Again
        </button>
      </div>
    );
  }

  const recent = Array.isArray(data?.recent)
    ? data.recent
    : [];

  return (
    <div className="admin-dashboard">

      {/* Heading */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <span className="text-primary fw-bold small">
            OWNERSHIP LEDGER / MANAGEMENT
          </span>

          <h3 className="fw-bold mt-2 mb-1">
            Admin Dashboard
          </h3>

          <p className="text-muted mb-0">
            Monitor users, assets and blockchain activity.
          </p>
        </div>

        <button
          className="btn btn-outline-primary"
          onClick={loadDashboard}
        >
          ↻ Refresh Data
        </button>
      </div>

      {/* Statistics */}
      <div className="row g-3 mb-4">
        {CARDS.map((card) => (
          <div
            className="col-12 col-sm-6 col-xl-3"
            key={card.key}
          >
            <div className="card admin-stat-card h-100 p-3">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <p className="text-muted small mb-2">
                    {card.label}
                  </p>

                  <h3 className="fw-bold mb-0">
                    {Number(data?.[card.key] ?? 0).toLocaleString()}
                  </h3>
                </div>

                <div className={`admin-stat-icon text-${card.color}`}>
                  {card.icon}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="card p-3 p-md-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <h5 className="fw-bold mb-1">
              Recent Activity
            </h5>

            <p className="text-muted small mb-0">
              Latest recorded platform activities.
            </p>
          </div>

          <span className="badge bg-primary">
            {recent.length} Activities
          </span>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Time</th>
                <th>Action</th>
                <th>Details</th>
              </tr>
            </thead>

            <tbody>
              {recent.length === 0 ? (
                <tr>
                  <td
                    colSpan="3"
                    className="text-center text-muted py-4"
                  >
                    No recent activity available.
                  </td>
                </tr>
              ) : (
                recent.map((item, index) => (
                  <tr key={index}>
                    <td className="small text-muted">
                      {formatDate(item.time)}
                    </td>

                    <td>
                      <span className="badge bg-light text-dark border">
                        {item.action || "Activity"}
                      </span>
                    </td>

                    <td className="small">
                      {item.detail || "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-muted small mt-3">
        Ownership Ledger · Admin Management Panel
      </p>

    </div>
  );
}
