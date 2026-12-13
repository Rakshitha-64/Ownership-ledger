import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorText } from "../api";

export default function Assets() {
  const [assets, setAssets] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/assets")
      .then((r) => setAssets(r.data))
      .catch((err) => setError(errorText(err)));
  }, []);

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!assets) return <p>Loading...</p>;

  return (
    <div className="card p-4">
      <div className="d-flex justify-content-between mb-3">
        <h4 className="mb-0">My assets</h4>
        <Link className="btn btn-primary" to="/upload">Upload new</Link>
      </div>
      {assets.length === 0 ? <p>No assets yet.</p> : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>ID</th><th>File</th><th>Type</th><th>Size</th>
                <th>SHA-256</th><th>Uploaded</th><th></th>
              </tr>
            </thead>
            <tbody>
              {assets.map((a) => (
                <tr key={a.id}>
                  <td>{a.id}</td>
                  <td>{a.file_name}</td>
                  <td>{a.file_type}</td>
                  <td>{(a.file_size / 1024).toFixed(1)} KB</td>
                  <td className="hash">{a.sha256.slice(0, 16)}...</td>
                  <td>{new Date(a.uploaded_at + "Z").toLocaleString()}</td>
                  <td>
                    <Link to={`/blockchain/${a.id}`}>Blockchain</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}