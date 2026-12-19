import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorText } from "../api";

export default function Upload() {
  const [file, setFile] = useState(null);
  const [description, setDescription] = useState("");
  const [license, setLicense] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [stage, setStage] = useState("");

  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!file || !file.type.startsWith("image/")) {
      setPreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  const selectFile = (selectedFile) => {
    if (!selectedFile) return;

    const allowedExtensions = /\.(png|jpg|jpeg|pdf|txt|mp4)$/i;

    if (!allowedExtensions.test(selectedFile.name)) {
      setError("Unsupported file type. Select PNG, JPG, PDF, TXT or MP4.");
      return;
    }

    setFile(selectedFile);
    setError("");
    setResult(null);
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} Bytes`;
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const submit = async (e) => {
    e.preventDefault();

    if (!file) {
      setError("Please select a file first.");
      return;
    }

    setError("");
    setResult(null);
    setBusy(true);

    try {
      const form = new FormData();

      form.append("file", file);
      form.append("description", description);
      form.append("license", license);

      setStage("Uploading asset to server...");

      const { data: asset } = await api.post(
        "/assets/upload",
        form
      );

      setStage("Running AI similarity analysis...");

      const { data: analysis } = await api.post(
        `/analysis/${asset.id}`
      );

      setStage("Uploading asset to IPFS...");

      let ipfs = null;
      let ipfsNote = "";

      try {
        ipfs = (await api.post(`/ipfs/${asset.id}`)).data;
      } catch (err) {
        ipfsNote = errorText(err);
      }

      setResult({
        asset,
        analysis,
        ipfs,
        ipfsNote
      });

      setStage("Processing completed.");

    } catch (err) {
      setError(errorText(err));
      setStage("");
    } finally {
      setBusy(false);
    }
  };

  const a = result?.analysis;

  const resetForm = () => {
    setFile(null);
    setDescription("");
    setLicense("");
    setResult(null);
    setError("");
    setStage("");
  };

  return (
    <div className="upload-page">

      {/* Page heading */}
      <div className="upload-heading">
        <div>
          <span className="upload-eyebrow">
            DIGITAL ASSET MANAGEMENT
          </span>
          <h3>Upload Digital Asset</h3>
          <p>
            Securely upload, analyse and store your digital property.
          </p>
        </div>
      </div>

      <div className="upload-layout">

        {/* Upload form */}
        <section className="upload-form-card">

          <div className="upload-card-heading">
            <div className="upload-heading-icon">↑</div>
            <div>
              <h5>Asset Information</h5>
              <p>Choose a file and provide its details.</p>
            </div>
          </div>

          {error && (
            <div className="upload-error">
              <strong>Upload error</strong>
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={submit}>

            <label className="upload-field-label">
              Select Digital File
            </label>

            <label
              htmlFor="asset-file-input"
              className={`upload-dropzone ${dragging ? "drag-active" : ""} ${file ? "file-selected" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                selectFile(e.dataTransfer.files?.[0]);
              }}
            >
              <input
                id="asset-file-input"
                type="file"
                accept=".png,.jpg,.jpeg,.pdf,.txt,.mp4"
                hidden
                disabled={busy}
                onChange={(e) => {
                  selectFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />

              {file ? (
                <>
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Selected file preview"
                      className="upload-image-preview"
                    />
                  ) : (
                    <div className="upload-file-symbol">📄</div>
                  )}

                  <strong className="selected-file-name">
                    {file.name}
                  </strong>

                  <span className="upload-file-meta">
                    {formatSize(file.size)} · {file.type || "File"}
                  </span>

                  <span className="upload-change-text">
                    Click to choose another file
                  </span>
                </>
              ) : (
                <>
                  <div className="upload-cloud-icon">☁</div>
                  <strong>Drag and drop your file here</strong>
                  <span>or click to browse your computer</span>
                  <small>PNG, JPG, PDF, TXT and MP4 supported</small>
                </>
              )}
            </label>

            <div className="upload-field">
              <label htmlFor="asset-description">
                Description <span>(Optional)</span>
              </label>
              <textarea
                id="asset-description"
                className="form-control"
                rows="3"
                placeholder="Describe your digital asset..."
                value={description}
                disabled={busy}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="upload-field">
              <label htmlFor="asset-license">
                License <span>(Optional)</span>
              </label>
              <input
                id="asset-license"
                type="text"
                className="form-control"
                placeholder="Example: Creative Commons, MIT..."
                value={license}
                disabled={busy}
                onChange={(e) => setLicense(e.target.value)}
              />
            </div>

            {busy && (
              <div className="upload-progress">
                <div className="spinner-border spinner-border-sm text-primary" />
                <span>{stage}</span>
              </div>
            )}

            <button
              type="submit"
              className="upload-submit-btn"
              disabled={busy || !file}
            >
              {busy ? "Processing..." : "↑ Upload and Analyse Asset"}
            </button>

            <p className="upload-security-note">
              🔒 Your asset will be processed through your existing
              server, AI analysis and IPFS workflow.
            </p>

          </form>
        </section>

        {/* Information panel */}
        <aside className="upload-info-card">
          <h5>Registration Workflow</h5>
          <p className="upload-info-description">
            Your digital asset passes through these processing stages.
          </p>

          <div className="upload-steps">

            <div className="upload-step">
              <div className="upload-step-number">01</div>
              <div>
                <strong>Asset Upload</strong>
                <span>Store the file through the backend.</span>
              </div>
            </div>

            <div className="upload-step">
              <div className="upload-step-number">02</div>
              <div>
                <strong>AI Similarity Analysis</strong>
                <span>Analyse the asset and its similarity.</span>
              </div>
            </div>

            <div className="upload-step">
              <div className="upload-step-number">03</div>
              <div>
                <strong>IPFS Storage</strong>
                <span>Attempt decentralized file storage.</span>
              </div>
            </div>

            <div className="upload-step">
              <div className="upload-step-number">04</div>
              <div>
                <strong>Blockchain Registration</strong>
                <span>Continue to the blockchain details page.</span>
              </div>
            </div>

          </div>

          <div className="upload-info-note">
            <strong>Important</strong>
            <p>
              AI analysis and IPFS processing happen after the
              initial asset upload. Blockchain registration is
              a separate step.
            </p>
          </div>
        </aside>

      </div>

      {/* Results */}
      {result && (
        <section className="upload-result-card">

          <div className="upload-result-heading">
            <div>
              <span className="upload-eyebrow">PROCESSING REPORT</span>
              <h4>Asset Analysis Result</h4>
            </div>

            <span className="upload-success-badge">
              ✓ Upload completed
            </span>
          </div>

          <div className="upload-classification">
            <span>AI Classification</span>

            <strong className={
              a?.classification === "NEW ASSET"
                ? "classification-new"
                : "classification-match"
            }>
              {a?.classification || "Not available"}
            </strong>
          </div>

          <div className="upload-result-grid">

            <div className="upload-result-item">
              <span>File Name</span>
              <strong>{result.asset.file_name}</strong>
            </div>

            <div className="upload-result-item">
              <span>Asset ID</span>
              <strong>#{result.asset.id}</strong>
            </div>

            <div className="upload-result-item">
              <span>Analysis Method</span>
              <strong>{a?.method || "—"}</strong>
            </div>

            <div className="upload-result-item">
              <span>Similarity Score</span>
              <strong>{a?.score ?? "—"}</strong>
            </div>

          </div>

          <div className="upload-hash-section">
            <span>SHA-256 Hash</span>
            <p className="hash">{result.asset.sha256 || "Not available"}</p>
          </div>

          {a?.match_id && (
            <p className="upload-match-note">
              Similar to existing asset: #{a.match_id}
            </p>
          )}

          {a?.note && (
            <p className="upload-analysis-note">{a.note}</p>
          )}

          <div className="upload-ipfs-status">
            <strong>IPFS Storage</strong>

            {result.ipfs ? (
              <>
                <span className="ipfs-success">✓ IPFS upload successful</span>
                <p className="hash">
                  CID: {result.ipfs.cid || "Not returned"}
                </p>
              </>
            ) : (
              <div className="ipfs-warning">
                IPFS upload was not completed.
                <p>{result.ipfsNote || "No IPFS CID was returned."}</p>
              </div>
            )}
          </div>

          <div className="upload-result-actions">
            <Link
              className="upload-blockchain-btn"
              to={`/blockchain/${result.asset.id}`}
            >
              Continue to Blockchain Registration →
            </Link>

            <button
              type="button"
              className="upload-reset-btn"
              onClick={resetForm}
            >
              Upload Another Asset
            </button>
          </div>

        </section>
      )}

    </div>
  );
}