import { Link } from "react-router-dom";

const STEPS = [
  ["1. Upload", "Add an image, PDF, text or video file."],
  ["2. Hash", "A SHA-256 fingerprint is computed and checked for exact duplicates."],
  ["3. Analyse", "AI compares similar content: pHash for images, TF-IDF for text."],
  ["4. Store", "The file goes to IPFS and returns a content identifier (CID)."],
  ["5. Register", "Your wallet records the hash, CID and timestamp on the blockchain."],
  ["6. Verify", "Anyone can check a file against the records and the chain."],
];

export default function Home() {
  const loggedIn = !!localStorage.getItem("token");
  return (
    <>
      <div className="card p-5 text-center text-white mb-4"
           style={{ background: "linear-gradient(135deg, #0b1f3a, #2563eb)" }}>
        <h1 className="fw-bold">Blockchain-Based Personal Ownership Ledger</h1>
        <p className="lead mb-4">
          Register digital files with a tamper-evident record of their hash,
          timestamp and ownership history, with AI-assisted similarity checks.
        </p>
        <div>
          {loggedIn ? (
            <Link className="btn btn-light btn-lg me-2" to="/upload">Upload a file</Link>
          ) : (
            <>
              <Link className="btn btn-light btn-lg me-2" to="/register">Get started</Link>
              <Link className="btn btn-outline-light btn-lg" to="/login">Login</Link>
            </>
          )}
        </div>
      </div>
      <div className="row g-3">
        {STEPS.map(([title, text]) => (
          <div className="col-md-4" key={title}>
            <div className="card p-3 h-100">
              <h6>{title}</h6>
              <p className="text-muted small mb-0">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}