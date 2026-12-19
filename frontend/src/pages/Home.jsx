import { Link } from "react-router-dom";

const STEPS = [
  ["01", "Upload Asset", "Upload an image, PDF, text or video file."],
  ["02", "Generate Hash", "Generate a SHA-256 fingerprint and check exact duplicates."],
  ["03", "AI Analysis", "Compare similar content using pHash, TF-IDF and cosine similarity."],
  ["04", "IPFS Storage", "Store files through IPFS and obtain a content identifier (CID)."],
  ["05", "Blockchain Registration", "Record the asset hash, CID and timestamp on the blockchain."],
  ["06", "Verify Asset", "Check file integrity and retrieve its registration details."],
];

const FEATURES = [
  {
    icon: "🔐",
    title: "File Integrity",
    description: "SHA-256 hashing helps identify exact file matches and detect changes.",
  },
  {
    icon: "⛓️",
    title: "Blockchain Records",
    description: "Maintain tamper-evident records of ownership claims and timestamps.",
  },
  {
    icon: "🤖",
    title: "AI Similarity Detection",
    description: "Identify potentially similar images, text and PDF content.",
  },
  {
    icon: "☁️",
    title: "IPFS Storage",
    description: "Use decentralized content-addressed storage for digital assets.",
  },
];

export default function Home() {
  return (
    <div className="dashboard-page">

      {/* Welcome Banner */}
      <section className="dashboard-hero">
        <div className="dashboard-hero-content">
          <span className="dashboard-eyebrow">
            DIGITAL ASSET MANAGEMENT
          </span>

          <h1>Welcome to Ownership Ledger</h1>

          <p>
            Secure your digital asset records with blockchain technology,
            cryptographic hashing, IPFS storage and AI-assisted similarity
            analysis.
          </p>

          <div className="dashboard-hero-actions">
            <Link to="/upload" className="dashboard-primary-btn">
              ＋ Upload New Asset
            </Link>

            <Link to="/verify" className="dashboard-secondary-btn">
              ✓ Verify Asset
            </Link>
          </div>
        </div>

        <div className="dashboard-hero-art">
          <div className="dashboard-art-circle">
            <span>⛓</span>
          </div>
          <strong>Digital Trust</strong>
          <small>Protect • Track • Verify</small>
        </div>
      </section>

      {/* Overview Cards */}
      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <span>PLATFORM OVERVIEW</span>
            <h2>What Your Platform Offers</h2>
          </div>
        </div>

        <div className="dashboard-overview-grid">

          <div className="dashboard-overview-card">
            <div className="dashboard-card-icon blue">▤</div>
            <h3>Asset Management</h3>
            <p>Upload and manage your registered digital files.</p>
            <Link to="/assets">View My Assets →</Link>
          </div>

          <div className="dashboard-overview-card">
            <div className="dashboard-card-icon purple">⛓</div>
            <h3>Blockchain Records</h3>
            <p>Review available blockchain registration records.</p>
            <Link to="/assets">Explore Assets →</Link>
          </div>

          <div className="dashboard-overview-card">
            <div className="dashboard-card-icon green">✓</div>
            <h3>File Verification</h3>
            <p>Check whether a file matches an existing record.</p>
            <Link to="/verify">Verify Now →</Link>
          </div>

          <div className="dashboard-overview-card">
            <div className="dashboard-card-icon orange">🤖</div>
            <h3>AI Analysis</h3>
            <p>Analyze potentially similar digital content.</p>
            <Link to="/upload">Analyze an Asset →</Link>
          </div>

        </div>
      </section>

      {/* Quick Actions */}
      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <span>QUICK ACCESS</span>
            <h2>Quick Actions</h2>
          </div>
        </div>

        <div className="dashboard-quick-actions">
          <Link to="/upload" className="dashboard-action">
            <span>＋</span>
            <div>
              <strong>Upload Asset</strong>
              <small>Add a new digital file</small>
            </div>
            <b>→</b>
          </Link>

          <Link to="/verify" className="dashboard-action">
            <span>✓</span>
            <div>
              <strong>Verify Asset</strong>
              <small>Check file authenticity</small>
            </div>
            <b>→</b>
          </Link>

          <Link to="/assets" className="dashboard-action">
            <span>▤</span>
            <div>
              <strong>My Assets</strong>
              <small>Manage your digital files</small>
            </div>
            <b>→</b>
          </Link>

          <Link to="/profile" className="dashboard-action">
            <span>◉</span>
            <div>
              <strong>My Profile</strong>
              <small>View account information</small>
            </div>
            <b>→</b>
          </Link>
        </div>
      </section>

      {/* Workflow */}
      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <span>HOW IT WORKS</span>
            <h2>Platform Workflow</h2>
            <p>Understand how your digital assets are processed.</p>
          </div>
        </div>

        <div className="dashboard-workflow-grid">
          {STEPS.map(([number, title, description]) => (
            <div className="dashboard-workflow-card" key={number}>
              <div className="dashboard-workflow-number">
                {number}
              </div>

              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Technology Highlights */}
      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <span>POWERED BY TECHNOLOGY</span>
            <h2>Core Technologies</h2>
          </div>
          <Link to="/about" className="dashboard-view-link">
            Explore Project →
          </Link>
        </div>

        <div className="dashboard-features-grid">
          {FEATURES.map((feature) => (
            <div className="dashboard-feature-card" key={feature.title}>
              <span>{feature.icon}</span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="dashboard-footer">
        <strong>Ownership Ledger</strong>
        <p>Secure Digital Ownership. Transparent Records.</p>
        <small>Final-Year B.Tech Project</small>
      </footer>

    </div>
  );
}