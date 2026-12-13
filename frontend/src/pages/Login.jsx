import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { errorText } from "../api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      // The login API expects form fields named username and password
      const body = new URLSearchParams({ username: email, password });
      const { data } = await api.post("/auth/login", body);
      localStorage.setItem("token", data.access_token);
      navigate("/assets");
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  };

  return (
    <div className="card p-4 mx-auto" style={{ maxWidth: 420 }}>
      <h4 className="mb-3">Login</h4>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={submit}>
        <input className="form-control mb-3" type="email" placeholder="Email"
               value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="form-control mb-3" type="password"
               placeholder="Password" value={password}
               onChange={(e) => setPassword(e.target.value)} required />
        <button className="btn btn-primary w-100" disabled={busy}>
          {busy ? "Logging in..." : "Login"}
        </button>
      </form>
      <p className="mt-3 mb-0">New here? <Link to="/register">Register</Link></p>
    </div>
  );
}