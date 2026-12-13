const TECH = [
  ["Frontend", "React, Vite, Bootstrap, Axios, Ethers.js"],
  ["Backend", "Python, FastAPI, SQLAlchemy, SQLite"],
  ["AI", "Perceptual hashing (pHash) for images; TF-IDF and cosine similarity for text and PDFs"],
  ["Integrity", "SHA-256 file hashing"],
  ["Storage", "IPFS (local node)"],
  ["Blockchain", "Solidity smart contract, Hardhat local network, MetaMask"],
];

export default function About() {
  return (
    <div className="card p-4">
      <h4>About this project</h4>
      <p>
        This final-year B.Tech project lets users register digital files and
        keep a tamper-evident record of when a claim was made, who made it and
        how ownership changed. It combines four technologies: blockchain,
        cryptographic hashing, IPFS and AI similarity analysis.
      </p>
      <table className="table">
        <tbody>
          {TECH.map(([k, v]) => (
            <tr key={k}><th style={{ width: 140 }}>{k}</th><td>{v}</td></tr>
          ))}
        </tbody>
      </table>
      <h6>Important limits</h6>
      <ul className="mb-0">
        <li>A blockchain registration is evidence of a recorded claim and its
            timestamp. It does not establish legal copyright or prove that the
            uploader created the content.</li>
        <li>Similarity scores are algorithmic indicators, not proof of copying.
            Only the SHA-256 comparison is an exact match.</li>
        <li>This demonstration runs on a local test blockchain.</li>
      </ul>
    </div>
  );
}