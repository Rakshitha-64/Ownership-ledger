import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { errorText } from "../api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const body = new URLSearchParams({
        username: email,
        password,
      });

      const { data } = await api.post("/auth/login", body);

      localStorage.setItem("token", data.access_token);
      navigate("/assets");
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-shell">

        {/* Left branding panel */}
        <section className="login-brand-panel">
          <div className="login-brand">
            <div className="login-brand-icon">O</div>
            <span>OWNERSHIP LEDGER</span>
          </div>

          <div className="login-brand-content">
            <span className="login-label">DIGITAL ASSET SECURITY</span>

            <h1>
              Your digital
              <br />
              assets. Your
              <br />
              <span>ownership.</span>
            </h1>

            <p>
              Securely manage, track and verify your digital assets
              with blockchain-powered ownership records.
            </p>

            <div className="login-feature-list">
              <div>
                <span className="login-feature-icon">✓</span>
                <span>Blockchain-backed ownership</span>
              </div>
              <div>
                <span className="login-feature-icon">✓</span>
                <span>Tamper-evident asset records</span>
              </div>
              <div>
                <span className="login-feature-icon">✓</span>
                <span>AI-assisted similarity detection</span>
              </div>
            </div>
          </div>

          <div className="login-brand-footer">
            <span>SECURE DIGITAL OWNERSHIP PLATFORM</span>
            <span>© 2026 Ownership Ledger</span>
          </div>
        </section>

        {/* Right login panel */}
        <section className="login-form-panel">
          <div className="login-mobile-brand">
            <div className="login-brand-icon">O</div>
            <span>OWNERSHIP LEDGER</span>
          </div>

          <div className="login-form-content">
            <div className="login-welcome-icon">↗</div>

            <span className="login-form-eyebrow">WELCOME BACK</span>
            <h2>Sign in to your account</h2>
            <p className="login-form-description">
              Enter your credentials to access your workspace.
            </p>

            {error && (
              <div className="login-error">
                <span>!</span>
                {error}
              </div>
            )}

            <form onSubmit={submit}>
              <div className="login-input-group">
                <label htmlFor="login-email">Email address</label>
                <div className="login-input-wrapper">
                  <span className="login-input-icon">✉</span>
                  <input
                    id="login-email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="login-input-group">
                <label htmlFor="login-password">Password</label>
                <div className="login-input-wrapper">
                  <span className="login-input-icon">▣</span>
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="login-submit-btn"
                disabled={busy}
              >
                {busy ? "Signing in..." : "Sign in to account"}
                {!busy && <span>→</span>}
              </button>
            </form>

            <div className="login-register">
              Don't have an account?
              <Link to="/register"> Create an account</Link>
            </div>

            <div className="login-security-note">
              <span>▣</span>
              Your session is protected with secure authentication.
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}