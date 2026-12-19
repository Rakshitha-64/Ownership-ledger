import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorText } from "../api";

const getType = (asset) => {
  const name = (asset.file_name || "").toLowerCase();
  const type = (asset.file_type || "").toLowerCase();

  if (type.includes("pdf") || name.endsWith(".pdf")) return "PDF";
  if (
    type.includes("image") ||
    /\.(png|jpg|jpeg|gif|webp)$/.test(name)
  ) return "Image";
  if (
    type.includes("video") ||
    /\.(mp4|mov|avi)$/.test(name)
  ) return "Video";
  if (type.includes("text") || name.endsWith(".txt")) return "Text";

  return "Other";
};

const getIcon = (type) => {
  const icons = {
    PDF: "📕",
    Image: "🖼️",
    Video: "🎬",
    Text: "📄",
    Other: "📁"
  };

  return icons[type] || "📁";
};

const formatSize = (bytes) => {
  const size = Number(bytes) || 0;

  if (size < 1024) return `${size} Bytes`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;

  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

export default function Assets() {
  const [assets, setAssets] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    api.get("/assets")
      .then((response) => {
        setAssets(Array.isArray(response.data) ? response.data : []);
      })
      .catch((err) => {
        setError(errorText(err));
      });
  }, []);

  const filteredAssets = useMemo(() => {
    if (!assets) return [];

    return assets.filter((asset) => {
      const fileName = (asset.file_name || "").toLowerCase();
      const matchesSearch = fileName.includes(search.toLowerCase());
      const matchesFilter =
        filter === "all" || getType(asset) === filter;

      return matchesSearch && matchesFilter;
    });
  }, [assets, search, filter]);

  const totalSize = (assets || []).reduce(
    (total, asset) => total + (Number(asset.file_size) || 0),
    0
  );

  if (error) {
    return (
      <div className="assets-error">
        <h5>Unable to load assets</h5>
        <p>{error}</p>
        <button
          className="btn btn-outline-danger"
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!assets) {
    return (
      <div className="assets-loading">
        <div className="spinner-border text-primary" />
        <p>Loading your digital assets...</p>
      </div>
    );
  }

  return (
    <div className="assets-page">

      {/* Page heading */}
      <div className="assets-heading">
        <div>
          <span className="assets-eyebrow">ASSET MANAGEMENT</span>
          <h3>My Digital Assets</h3>
          <p>
            Manage, search and track your registered digital property.
          </p>
        </div>

        <Link to="/upload" className="assets-upload-btn">
          <span>＋</span> Upload New Asset
        </Link>
      </div>

      {/* Statistics */}
      <div className="assets-stats-grid">

        <div className="asset-stat-card">
          <div className="asset-stat-icon blue">▤</div>
          <div>
            <span>Total Assets</span>
            <h3>{assets.length}</h3>
            <small>Registered digital files</small>
          </div>
        </div>

        <div className="asset-stat-card">
          <div className="asset-stat-icon purple">◈</div>
          <div>
            <span>File Categories</span>
            <h3>{new Set(assets.map(getType)).size}</h3>
            <small>Different file types</small>
          </div>
        </div>

        <div className="asset-stat-card">
          <div className="asset-stat-icon green">◉</div>
          <div>
            <span>Total Storage</span>
            <h3>{formatSize(totalSize)}</h3>
            <small>Combined file size</small>
          </div>
        </div>

      </div>

      {/* Asset library */}
      <section className="assets-table-card">

        <div className="assets-toolbar">
          <div>
            <h5>Asset Library</h5>
            <span>{filteredAssets.length} of {assets.length} assets displayed</span>
          </div>

          <div className="assets-filters">
            <input
              type="search"
              className="form-control"
              placeholder="Search file name..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select
              className="form-select"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="all">All Types</option>
              <option value="Image">Images</option>
              <option value="PDF">PDF</option>
              <option value="Video">Videos</option>
              <option value="Text">Text</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        
                {filteredAssets.length === 0 ? (
  <div className="assets-empty">
    <div className="empty-icon">📂</div>
    <h5>No matching assets</h5>
    <p>Try another search or upload a new digital asset.</p>
    <Link to="/upload" className="assets-upload-btn">
      Upload Asset
    </Link>
  </div>
) : (
  <>
    {/* Desktop table */}
    <div className="table-responsive assets-table-wrapper assets-desktop-view">
      <table className="table assets-table align-middle mb-0">
        <thead>
          <tr>
            <th>ASSET</th>
            <th>TYPE</th>
            <th>SIZE</th>
            <th>SHA-256 HASH</th>
            <th>UPLOADED</th>
            <th>ACTION</th>
          </tr>
        </thead>

        <tbody>
          {filteredAssets.map((asset) => {
            const type = getType(asset);

            return (
              <tr key={asset.id}>
                <td>
                  <div className="asset-file">
                    <div className="file-icon">{getIcon(type)}</div>
                    <div className="asset-file-info">
                      <strong>{asset.file_name || "Unnamed file"}</strong>
                      <small>Asset ID: #{asset.id}</small>
                    </div>
                  </div>
                </td>

                <td>
                  <span className={`asset-type-badge type-${type.toLowerCase()}`}>
                    {type}
                  </span>
                </td>

                <td className="asset-size">
                  {formatSize(asset.file_size)}
                </td>

                <td>
                  <span className="asset-hash" title={asset.sha256 || ""}>
                    {asset.sha256 ? `${asset.sha256.slice(0, 16)}...` : "—"}
                  </span>
                </td>

                <td className="asset-date">
                  {formatDate(asset.uploaded_at)}
                </td>

                <td>
                  <Link
                    className="asset-action-btn"
                    to={`/blockchain/${asset.id}`}
                  >
                    View Details <span>→</span>
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>

    {/* Mobile asset cards */}
    <div className="assets-mobile-list">
      {filteredAssets.map((asset) => {
        const type = getType(asset);

        return (
          <div className="assets-mobile-card" key={asset.id}>
            <div className="assets-mobile-card-heading">
              <div className="file-icon">{getIcon(type)}</div>

              <div className="assets-mobile-file-info">
                <strong>{asset.file_name || "Unnamed file"}</strong>
                <small>Asset ID: #{asset.id}</small>
              </div>

              <span className={`asset-type-badge type-${type.toLowerCase()}`}>
                {type}
              </span>
            </div>

            <div className="assets-mobile-details">
              <div>
                <span>File Size</span>
                <strong>{formatSize(asset.file_size)}</strong>
              </div>

              <div>
                <span>Uploaded</span>
                <strong>{formatDate(asset.uploaded_at)}</strong>
              </div>
            </div>

            <div className="assets-mobile-hash">
              <span>SHA-256 Hash</span>
              <code>{asset.sha256 || "—"}</code>
            </div>

            <Link
              className="asset-action-btn assets-mobile-action"
              to={`/blockchain/${asset.id}`}
            >
              View Details <span>→</span>
            </Link>
          </div>
        );
      })}
    </div>
  </>
)}
                          
      </section>               
                      
        
      {/* Footer */}
      <div className="assets-footer">
        <span>🔒 Secure Digital Asset Management</span>
        <span>SHA-256 Protected</span>
      </div>

    </div>
  );
}