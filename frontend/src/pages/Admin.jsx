import { useEffect, useState } from "react";
import api, { errorText } from "../api";

const CARDS = [
  ["users", "Registered users"], ["assets", "Uploaded assets"],
  ["registrations", "Blockchain registrations"],
  ["transfers", "Ownership transfers"],
  ["exact_duplicates", "Exact duplicates blocked"],
  ["potentially_similar", "Potentially similar assets"],
  ["verifications", "Verifications run"],
];

export default function Admin() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/admin/dashboard")
      .then((r) => setData(r.data))
      .catch((err) => setError(errorText(err)));
  }, []);

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!data) return <p>Loading...</p>;

  return (
    <>
      <h4 className="mb-3">Admin dashboard</h4>
      <div className="row g-3 mb-4">
        {CARDS.map(([key, label]) => (
          <div className="col-6 col-md-3" key={key}>
            <div className="card p-3 text-center">
              <div className="fs-2 fw-bold">{data[key]}</div>
              <div className="text-muted small">{label}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="card p-4">
        <h5>Recent activity</h5>
        <table className="table table-sm mb-0">
          <thead><tr><th>Time</th><th>Action</th><th>Details</th></tr></thead>
          <tbody>
            {data.recent.map((r, i) => (
              <tr key={i}>
                <td>{new Date(r.time).toLocaleString()}</td>
                <td>{r.action}</td><td>{r.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}