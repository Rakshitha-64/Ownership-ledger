const TECH = [
  {
    name: "Frontend",
    icon: "🎨",
    description: "React, Vite, Bootstrap, Axios and Ethers.js",
  },
  {
    name: "Backend",
    icon: "⚙️",
    description: "Python, FastAPI, SQLAlchemy and SQLite",
  },
  {
    name: "AI Similarity",
    icon: "🤖",
    description: "Perceptual hashing (pHash), TF-IDF and cosine similarity",
  },
  {
    name: "File Integrity",
    icon: "🔐",
    description: "SHA-256 cryptographic file hashing",
  },
  {
    name: "Decentralized Storage",
    icon: "☁️",
    description: "IPFS local node for decentralized file storage",
  },
  {
    name: "Blockchain",
    icon: "⛓️",
    description: "Solidity, Hardhat local network and MetaMask",
  },
];

const OBJECTIVES = [
  "Maintain tamper-evident records of digital asset registration.",
  "Track ownership claims and asset transfer history.",
  "Support licensing information for registered digital assets.",
  "Detect exact file matches using SHA-256 hashing.",
  "Identify potentially similar images, text and PDF documents.",
  "Store digital assets using IPFS.",
];

const WORKFLOW = [
  ["01", "Upload Asset", "Select and upload an image, document or other digital file."],
  ["02", "Generate Hash", "Create a unique SHA-256 fingerprint for file integrity."],
  ["03", "AI Analysis", "Analyze possible similarities with existing registered assets."],
  ["04", "IPFS Storage", "Store the digital asset using the IPFS local node."],
  ["05", "Blockchain Registration", "Register the ownership claim on the blockchain."],
  ["06", "Verify Asset", "Check file integrity and retrieve its registration details."],
];

export default function About() {
  return (
    <div className="about-page">

      {/* Hero Section */}
      <section className="about-hero">
        <div className="about-hero-content">
          <span className="about-tag">ABOUT THE PROJECT</span>

          <h1>
            Ownership <span>Ledger</span>
          </h1>

          <p>
            A blockchain-based digital asset ownership and verification
            platform that combines tamper-evident records, decentralized
            storage and AI-assisted similarity detection.
          </p>

          <div className="about-hero-points">
            <span>✓ Secure Records</span>
            <span>✓ Ownership Tracking</span>
            <span>✓ AI Similarity Analysis</span>
          </div>
        </div>

        <div className="about-hero-visual">
          <div className="about-visual-icon">⛓</div>
          <h3>Digital Trust</h3>
          <p>Protect. Track. Verify.</p>
        </div>
      </section>

      {/* Project Introduction */}
      <section className="about-section">
        <div className="about-section-heading">
          <span>PROJECT OVERVIEW</span>
          <h2>What is Ownership Ledger?</h2>
        </div>

        <div className="about-intro-card">
          <p>
            Ownership Ledger is a final-year B.Tech project designed to
            help users register digital files and maintain tamper-evident
            records of ownership claims, registration timestamps and
            ownership changes.
          </p>

          <p>
            The platform integrates blockchain technology, cryptographic
            hashing, IPFS storage and AI-assisted similarity analysis
            to support digital asset provenance and verification.
          </p>
        </div>
      </section>

      {/* Objectives */}
      <section className="about-section">
        <div className="about-section-heading">
          <span>OUR GOALS</span>
          <h2>Project Objectives</h2>
        </div>

        <div className="about-objectives-grid">
          {OBJECTIVES.map((item, index) => (
            <div className="about-objective" key={index}>
              <span className="about-check">✓</span>
              <p>{item}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Technology Stack */}
      <section className="about-section">
        <div className="about-section-heading">
          <span>TECHNOLOGY STACK</span>
          <h2>Technologies We Use</h2>
          <p>
            The tools and technologies powering the Ownership Ledger platform.
          </p>
        </div>

        <div className="about-tech-grid">
          {TECH.map((tech) => (
            <div className="about-tech-card" key={tech.name}>
              <div className="about-tech-icon">{tech.icon}</div>
              <h3>{tech.name}</h3>
              <p>{tech.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Workflow */}
      <section className="about-section">
        <div className="about-section-heading">
          <span>HOW IT WORKS</span>
          <h2>Project Workflow</h2>
        </div>

        <div className="about-workflow">
          {WORKFLOW.map(([number, title, description]) => (
            <div className="about-workflow-item" key={number}>
              <div className="about-workflow-number">{number}</div>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Important Limitations */}
      <section className="about-section">
        <div className="about-section-heading">
          <span>TRANSPARENCY</span>
          <h2>Important Limitations</h2>
        </div>

        <div className="about-limitations">
          <div className="about-limit-item">
            <strong>01. Ownership Claims</strong>
            <p>
              Blockchain registration records a claim, its timestamp and
              associated information. It does not independently establish
              legal copyright or prove that the uploader created the content.
            </p>
          </div>

          <div className="about-limit-item">
            <strong>02. Similarity Detection</strong>
            <p>
              Similarity scores are algorithmic indicators, not proof of
              copying. Only a matching SHA-256 hash establishes an exact
              file match.
            </p>
          </div>

          <div className="about-limit-item">
            <strong>03. Blockchain Network</strong>
            <p>
              This demonstration uses a local Hardhat test blockchain.
              It is not currently deployed on a public blockchain network.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="about-footer">
        <h3>Ownership Ledger</h3>
        <p>Secure Digital Ownership. Transparent Records.</p>
        <span>Final-Year B.Tech Project</span>
      </footer>

    </div>
  );
}