import { useState } from "react";
import { Link } from "react-router-dom";
import api, { errorText } from "../api";
export default function Upload() {
  const [file, setFile] = useState(null);
  const [description, setDescription] = useState("");
  const [license, setLicense] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("description", description);
      form.append("license", license);
      const { data: asset } = await api.post("/assets/upload", form);
      const { data: analysis } = await api.post(`/analysis/${asset.id}`);
      let ipfs = null;
      let ipfsNote = "";
      try {
        ipfs = (await api.post(`/ipfs/${asset.id}`)).data;
      } catch (err) {
        ipfsNote = errorText(err);
      }
      setResult({ asset, analysis, ipfs, ipfsNote });
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  };

  const a = result?.analysis;
  return (
    <div className="row g-4">
      <div className="col-md-5">
        <div className="card p-4">
          <h4 className="mb-3">Upload digital asset</h4>
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={submit}>
            <input className="form-control mb-3" type="file"
                   accept=".png,.jpg,.jpeg,.pdf,.txt,.mp4"
                   onChange={(e) => setFile(e.target.files[0])} required />
            <input className="form-control mb-3" placeholder="Description (optional)"
                   value={description}
                   onChange={(e) => setDescription(e.target.value)} />
            <input className="form-control mb-3" placeholder="License (optional)"
                   value={license} onChange={(e) => setLicense(e.target.value)} />
            <button className="btn btn-primary w-100" disabled={busy}>
              {busy ? "Uploading and analysing..." : "Upload and analyse"}
            </button>
          </form>
        </div>
      </div>
      {result && (
        <div className="col-md-7">
          <div className="card p-4">
            <h5>Analysis result</h5>
            <span className={"badge fs-6 mb-3 align-self-start " +
              (a.classification === "NEW ASSET" ? "bg-success" : "bg-warning text-dark")}>
              {a.classification}
            </span>
            <p className="mb-1"><b>File:</b> {result.asset.file_name} (ID {result.asset.id})</p>
            <p className="mb-1"><b>SHA-256:</b></p>
            <p className="hash">{result.asset.sha256}</p>
            <p className="mb-1"><b>Method:</b> {a.method} | <b>Score:</b> {a.score}
              {a.match_id && <> | <b>Similar to asset:</b> {a.match_id}</>}</p>
            <p className="text-muted small">{a.note}</p>
            <hr />
            <p className="mb-1"><b>IPFS CID:</b></p>
            {result.ipfs
              ? <p className="hash">{result.ipfs.cid}</p>
              : <div className="alert alert-warning mb-0">{result.ipfsNote}</div>}
          </div>
        </div>
      )}
      <Link className="btn btn-primary mt-3"
      to={`/blockchain/${result.asset.id}`}>Register on blockchain</Link>
    </div>
  );
}