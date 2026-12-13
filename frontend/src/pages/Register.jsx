import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { errorText } from "../api";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post("/auth/register", form);
      navigate("/login");
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  };

  return (
    <div className="card p-4 mx-auto" style={{ maxWidth: 420 }}>
      <h4 className="mb-3">Create account</h4>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={submit}>
        <input className="form-control mb-3" name="name" placeholder="Name"
               value={form.name} onChange={change} required />
        <input className="form-control mb-3" name="email" type="email"
               placeholder="Email" value={form.email} onChange={change} required />
        <input className="form-control mb-3" name="password" type="password"
               placeholder="Password (8+ characters)" value={form.password}
               onChange={change} required />
        <button className="btn btn-primary w-100" disabled={busy}>
          {busy ? "Creating..." : "Register"}
        </button>
      </form>
      <p className="mt-3 mb-0">Have an account? <Link to="/login">Login</Link></p>
    </div>
  );
}