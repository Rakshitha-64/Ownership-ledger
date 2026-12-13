# Blockchain-Based Personal Ownership Ledger + AI Content Analysis

A final-year B.Tech CSE project. Users upload digital files, and the system
records a SHA-256 hash, checks for exact and similar content, stores the file
on IPFS and registers the ownership claim on a blockchain.

**Important:** a blockchain registration is evidence of a recorded claim and
its timestamp. It does not establish legal copyright or prove who created the
file. Similarity scores are indicators, not proof of copying.

## Features
- Register and login (bcrypt password hashing, JWT tokens, admin role)
- Upload images, PDF, text and MP4 files with validation and size limits
- SHA-256 hashing and exact duplicate detection
- AI similarity: pHash for images, TF-IDF + cosine similarity for text/PDF
- IPFS storage (local node), real CIDs only
- Solidity smart contract: register, transfer, ownership history
- Verification page, ownership history, admin dashboard

## Requirements (Windows 10/11)
Python 3.12+ (tested on 3.14), Node.js 22+, Git, VS Code, IPFS Desktop
(free), MetaMask browser extension (free). No paid services are needed.

## One-time setup
```powershell
# 1. Python environment (from the project root)
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt

# 2. Backend secret
cd backend
copy .env.example .env
python -c "import secrets; print('SECRET_KEY=' + secrets.token_hex(32))"
# paste that line into backend\.env, replacing the SECRET_KEY line
cd ..

# 3. Blockchain and frontend packages
cd blockchain
npm install
cd ..\frontend
npm install
cd ..
```

## Running the project (5 windows)
1. Open **IPFS Desktop** and wait until it is connected.
2. Local blockchain: `cd blockchain` then `npx hardhat node` (leave open).
3. Deploy the contract (another terminal):
   `cd blockchain` then `npx hardhat run scripts/deploy.ts --network localhost`.
   This writes `backend\contract.json`. Redo this whenever the node restarts.
4. Backend: `cd backend` then `python -m uvicorn main:app --reload`
   (API docs at http://127.0.0.1:8000/docs).
5. Frontend: `cd frontend` then `npm run dev`, then open http://localhost:5173.

## MetaMask setup
Import two accounts from the `hardhat node` output (these are public test
keys, never use real funds). The app adds the "Hardhat Local" network
(chain ID 31337, RPC http://127.0.0.1:8545) on first use.

## Tests
```powershell
cd backend
python -m pytest -v          # backend tests (29)
cd ..\blockchain
npx hardhat test             # smart contract tests (7)
```
Sample files: run `python make_samples.py` to create `sample_data\`.

## Demo flow
Register, upload `sample_data\original.png`, register it on the blockchain
with MetaMask, upload `resized_copy.png` to see the similarity result,
verify a file, transfer ownership to the second account, view the history,
and open the admin dashboard with an admin account.

## Making an admin
```powershell
cd backend
python -c "from database import SessionLocal; from models.user import User; db=SessionLocal(); u=db.query(User).filter_by(email='YOUR_EMAIL').first(); u.role='admin'; db.commit(); print(u.email, u.role)"
```

## Limitations
- Runs on a local test blockchain, so data resets when the node restarts.
- IPFS content is available only while the local node is online.
- pHash works best on photos. Videos and other types get exact-hash checks only.
- SQLite is used for the demo. The SQLAlchemy layer allows PostgreSQL later.