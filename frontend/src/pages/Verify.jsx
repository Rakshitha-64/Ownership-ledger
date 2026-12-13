import { useState } from "react";
import api, { errorText } from "../api";

const COLORS = {
  "REGISTERED EXACT MATCH": "success",
  "EXACT FILE MATCH, NOT REGISTERED ON BLOCKCHAIN": "warning",
  "POTENTIALLY SIMILAR CONTENT FOUND": "warning",
  "BLOCKCHAIN RECORD UNAVAILABLE": "secondary",
  "NO EXACT MATCH FOUND": "info",
};

export default function Verify() {
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [res, setRes] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setRes(null);
    setBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      setRes((await api.post("/verification/verify", form)).data);
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  };

  const chain = res?.blockchain;
  return (
    <div className="row g-4">
      <div className="col-md-5">
        <div className="card p-4">
          <h4 className="mb-3">Verify ownership</h4>
          <p className="text-muted small">
            Upload any file. The system compares its SHA-256 hash with the
            registered records and the blockchain. Verifying does not store
            the file.
          </p>
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={submit}>
            <input className="form-control mb-3" type="file"
                   accept=".png,.jpg,.jpeg,.pdf,.txt,.mp4"
                   onChange={(e) => setFile(e.target.files[0])} required />
            <button className="btn btn-primary w-100" disabled={busy}>
              {busy ? "Verifying..." : "Verify"}
            </button>
          </form>
        </div>
      </div>
      {res && (
        <div className="col-md-7">
          <div className="card p-4">
            <span className={`badge fs-6 mb-3 align-self-start bg-${COLORS[res.result] || "secondary"}`}>
              {res.result}
            </span>
            <p className="mb-1"><b>SHA-256:</b></p>
            <p className="hash">{res.sha256}</p>
            {res.asset_id && <p className="mb-1"><b>Matching asset ID:</b> {res.asset_id}</p>}
            {chain && (
              <>
                <p className="mb-1"><b>Current owner:</b> <span className="hash">{chain.owner}</span></p>
                <p className="mb-1"><b>Original owner:</b> <span className="hash">{chain.original_owner}</span></p>
                <p className="mb-1"><b>Registered at:</b> {new Date(chain.registered_at * 1000).toLocaleString()}</p>
                <p className="mb-1"><b>IPFS CID:</b> <span className="hash">{chain.cid || "none"}</span></p>
              </>
            )}
            {!res.blockchain_checked && (
              <div className="alert alert-warning">
                The blockchain could not be reached, so ownership is unchecked.
              </div>
            )}
            {res.similar && (
              <div className="alert alert-warning">
                Similar to asset {res.similar.asset_id} (score {res.similar.score},
                method {res.similar.method}). This is an indicator, not a
                judgement about copying.
              </div>
            )}
            <p className="text-muted small mb-0">{res.note}</p>
          </div>
        </div>
      )}
    </div>
  );
}