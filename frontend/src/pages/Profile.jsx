import { useCallback, useEffect, useState } from "react";
import api, { errorText } from "../api";

export default function Profile() {
  const [me, setMe] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/auth/me");
      setMe(response.data);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  if (loading) {
    return (
      <div className="card p-5 text-center">
        <div className="spinner-border text-primary mx-auto mb-3" />
        <h5>Loading your profile...</h5>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger">
        {error}
        <button
          className="btn btn-outline-danger btn-sm ms-3"
          onClick={loadProfile}
        >
          Retry
        </button>
      </div>
    );
  }

  const initials = (me?.name || "U")
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="profile-page">

      {/* Heading */}
      <div className="mb-4">
        <span className="text-primary small fw-bold">
          OWNERSHIP LEDGER / ACCOUNT
        </span>

        <h3 className="fw-bold mt-2 mb-1">
          My Profile
        </h3>

        <p className="text-muted">
          Manage and view your account information.
        </p>
      </div>

      {/* Profile Card */}
      <div className="card profile-main-card mb-4">
        <div className="profile-cover"></div>

        <div className="profile-content">
          <div className="profile-avatar">
            {initials}
          </div>

          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mt-3">
            <div>
              <h4 className="fw-bold mb-1">
                {me.name || "User"}
              </h4>

              <p className="text-muted mb-0">
                {me.email}
              </p>
            </div>

            <span className="badge bg-success px-3 py-2">
              <span className="me-1">●</span>
              Account Active
            </span>
          </div>
        </div>
      </div>

      {/* Account Information */}
      <div className="card p-4 mb-4">
        <h5 className="fw-bold mb-4">
          Account Information
        </h5>

        <div className="row g-4">

          <div className="col-md-6">
            <div className="profile-info-box">
              <div className="text-muted small mb-2">
                FULL NAME
              </div>

              <div className="fw-semibold">
                {me.name || "Not available"}
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="profile-info-box">
              <div className="text-muted small mb-2">
                EMAIL ADDRESS
              </div>

              <div className="fw-semibold text-break">
                {me.email || "Not available"}
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="profile-info-box">
              <div className="text-muted small mb-2">
                ACCOUNT ROLE
              </div>

              <span className="badge bg-primary px-3 py-2">
                {me.role || "User"}
              </span>
            </div>
          </div>

          <div className="col-md-6">
            <div className="profile-info-box">
              <div className="text-muted small mb-2">
                ACCOUNT STATUS
              </div>

              <span className="text-success fw-semibold">
                ● Active
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Security Information */}
      <div className="card p-4">
        <h5 className="fw-bold mb-3">
          Account Security
        </h5>

        <div className="d-flex align-items-center gap-3">
          <div className="profile-security-icon">
            🔐
          </div>

          <div>
            <div className="fw-semibold">
              Secure Login
            </div>

            <p className="text-muted small mb-0">
              Your account uses authenticated access
              to protect your digital assets.
            </p>
          </div>
        </div>
      </div>

      <div className="text-muted small mt-3">
        Ownership Ledger · Personal Account
      </div>

    </div>
  );
}