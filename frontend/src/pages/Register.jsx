import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { errorText } from "../api";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const navigate = useNavigate();

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      await api.post("/auth/register", form);
      navigate("/login");
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-shell">

        {/* Branding panel */}
        <section className="register-brand-panel">
          <div className="register-brand">
            <div className="register-brand-icon">O</div>
            <span>OWNERSHIP LEDGER</span>
          </div>

          <div className="register-brand-content">
            <span className="register-label">START YOUR JOURNEY</span>

            <h1>
              Protect what
              <br />
              you create.
              <br />
              <span>Own your work.</span>
            </h1>

            <p>
              Create your account and take control of your digital
              assets with secure ownership records and blockchain
              technology.
            </p>

            <div className="register-feature-list">
              <div>
                <span>✓</span>
                <p>Register your digital assets</p>
              </div>
              <div>
                <span>✓</span>
                <p>Track ownership and licensing</p>
              </div>
              <div>
                <span>✓</span>
                <p>Verify authenticity securely</p>
              </div>
            </div>
          </div>

          <div className="register-brand-footer">
            SECURE DIGITAL OWNERSHIP PLATFORM
            <span>© 2026 Ownership Ledger</span>
          </div>
        </section>

        {/* Registration form */}
        <section className="register-form-panel">
          <div className="register-mobile-brand">
            <div className="register-brand-icon">O</div>
            <span>OWNERSHIP LEDGER</span>
          </div>

          <div className="register-form-content">
            <div className="register-welcome-icon">✦</div>

            <span className="register-eyebrow">CREATE YOUR ACCOUNT</span>
            <h2>Get started today</h2>

            <p className="register-description">
              Fill in your details to create your secure workspace.
            </p>

            {error && (
              <div className="register-error">
                <span>!</span>
                {error}
              </div>
            )}

            <form onSubmit={submit}>
              <div className="register-input-group">
                <label htmlFor="register-name">Full name</label>
                <div className="register-input-wrapper">
                  <span>♙</span>
                  <input
                    id="register-name"
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={change}
                    autoComplete="name"
                    required
                  />
                </div>
              </div>

              <div className="register-input-group">
                <label htmlFor="register-email">Email address</label>
                <div className="register-input-wrapper">
                  <span>✉</span>
                  <input
                    id="register-email"
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={form.email}
                    onChange={change}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="register-input-group">
                <label htmlFor="register-password">Password</label>
                <div className="register-input-wrapper">
                  <span>▣</span>
                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Create a password"
                    value={form.password}
                    onChange={change}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <small className="register-hint">
                  Use a strong password for your account.
                </small>
              </div>

              <button
                type="submit"
                className="register-submit-btn"
                disabled={busy}
              >
                {busy ? "Creating account..." : "Create account"}
                {!busy && <span>→</span>}
              </button>
            </form>

            <div className="register-login-link">
              Already have an account?
              <Link to="/login"> Sign in</Link>
            </div>

            <div className="register-security-note">
              <span>▣</span>
              Your account details are handled securely.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}