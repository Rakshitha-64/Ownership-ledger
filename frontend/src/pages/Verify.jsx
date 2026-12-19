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

    if (!file) {
      setError("Please select a file first.");
      return;
    }

    setError("");
    setRes(null);
    setBusy(true);

    try {
      const form = new FormData();
      form.append("file", file);

      const response = await api.post("/verification/verify", form);
      setRes(response.data);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const chain = res?.blockchain;
  const statusColor = COLORS[res?.result] || "secondary";

  return (
    <div className="verify-page">
      <div className="verify-heading">
        <div>
          <span className="verify-eyebrow">ASSET AUTHENTICITY</span>
          <h2>Verify Asset</h2>
          <p>Check file integrity, registered ownership and blockchain records.</p>
        </div>
        <div className="verify-heading-icon">✓</div>
      </div>

      <div className="verify-layout">
        <section className="verify-card verify-upload-card">
          <div className="verify-card-icon">⌕</div>
          <h4>Verify ownership</h4>
          <p className="verify-description">
            Select a file to check whether it matches a registered asset.
            Your verification upload is not stored as a new asset.
          </p>

          {error && <div className="verify-error">{error}</div>}

          <form onSubmit={submit}>
            <label className="verify-file-label" htmlFor="verify-file">
              Select your file
            </label>

            <input
              id="verify-file"
              className="verify-file-input"
              type="file"
              accept=".png,.jpg,.jpeg,.pdf,.txt,.mp4"
              onChange={(e) => {
                setFile(e.target.files?.[0] || null);
                setError("");
                setRes(null);
              }}
              required
            />

            {file && (
              <div className="verify-selected-file">
                <span>📄</span>
                <div>
                  <strong>{file.name}</strong>
                  <small>{(file.size / 1024).toFixed(1)} KB</small>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="verify-submit-btn"
              disabled={busy}
            >
              {busy ? "Verifying asset..." : "✓  Verify Asset"}
            </button>
          </form>

          <div className="verify-security-note">
            <span>🔒</span>
            <p>
              <strong>Secure verification</strong>
              <br />
              SHA-256 matching and blockchain checks help validate
              the registered asset record.
            </p>
          </div>
        </section>

        <section className="verify-card verify-info-card">
          <h4>What gets verified?</h4>
          <p className="verify-description">
            Your selected file is checked through these verification stages.
          </p>

          {[
            ["01", "File fingerprint", "Generates a SHA-256 hash."],
            ["02", "Exact match", "Checks registered file records."],
            ["03", "Blockchain record", "Checks ownership and registration details."],
            ["04", "Similarity analysis", "Reports potentially similar content when available."],
          ].map((item) => (
            <div className="verify-stage" key={item[0]}>
              <span>{item[0]}</span>
              <div>
                <strong>{item[1]}</strong>
                <p>{item[2]}</p>
              </div>
            </div>
          ))}
        </section>
      </div>

      {res && (
        <section className="verify-card verify-report">
          <div className="verify-report-heading">
            <div>
              <span className="verify-eyebrow">VERIFICATION SUMMARY</span>
              <h3>Verification Report</h3>
            </div>
            <span className={`verify-status ${statusColor}`}>
              {res.result}
            </span>
          </div>

          <div className="verify-hash-box">
            <span>SHA-256 FINGERPRINT</span>
            <p>{res.sha256 || "Not available"}</p>
          </div>

          {res.asset_id && (
            <div className="verify-detail-row">
              <span>Matching Asset ID</span>
              <strong>{res.asset_id}</strong>
            </div>
          )}

          {chain && (
            <>
              <h4 className="verify-section-title">Blockchain Ownership Details</h4>

              <div className="verify-details-grid">
                <div className="verify-detail-box">
                  <span>Current Owner</span>
                  <p>{chain.owner || "Not available"}</p>
                </div>
                <div className="verify-detail-box">
                  <span>Original Owner</span>
                  <p>{chain.original_owner || "Not available"}</p>
                </div>
                <div className="verify-detail-box">
                  <span>Registered At</span>
                  <p>
                    {chain.registered_at
                      ? new Date(chain.registered_at * 1000).toLocaleString()
                      : "Not available"}
                  </p>
                </div>
                <div className="verify-detail-box">
                  <span>IPFS Content ID</span>
                  <p>{chain.cid || "Not available"}</p>
                </div>
              </div>
            </>
          )}

          {!res.blockchain_checked && (
            <div className="verify-warning">
              Blockchain unavailable. Ownership could not be verified.
            </div>
          )}

          {res.similar && (
            <div className="verify-warning">
              <strong>Similarity detected</strong>
              <p>
                Similar to asset: {res.similar.asset_id}
                <br />
                Score: {res.similar.score}
                <br />
                Method: {res.similar.method}
              </p>
              <small>Similarity is an indicator, not proof of copying.</small>
            </div>
          )}

          {res.note && <p className="verify-note">{res.note}</p>}
        </section>
      )}
    </div>
  );
}