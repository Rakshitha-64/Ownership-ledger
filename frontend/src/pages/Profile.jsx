import { useEffect, useState } from "react";
import api, { errorText } from "../api";

export default function Profile() {
  const [me, setMe] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/auth/me")
      .then((r) => setMe(r.data))
      .catch((err) => setError(errorText(err)));
  }, []);

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!me) return <p>Loading...</p>;

  return (
    <div className="card p-4 mx-auto" style={{ maxWidth: 480 }}>
      <h4 className="mb-3">My profile</h4>
      <p className="mb-1"><b>Name:</b> {me.name}</p>
      <p className="mb-1"><b>Email:</b> {me.email}</p>
      <p className="mb-0"><b>Role:</b> {me.role}</p>
    </div>
  );
}