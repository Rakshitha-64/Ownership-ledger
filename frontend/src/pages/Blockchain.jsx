import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { BrowserProvider, Contract, isAddress } from "ethers";
import api, { errorText } from "../api";

const CHAIN_ID = "0x7a69";

async function connectWallet() {
  if (!window.ethereum) {
    throw new Error("Please install MetaMask.");
  }

  await window.ethereum.request({
    method: "eth_requestAccounts"
  });

  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: CHAIN_ID }]
    });
  } catch (e) {
    if (e.code !== 4902) throw e;

    await window.ethereum.request({
      method: "wallet_addEthereumChain",
      params: [{
        chainId: CHAIN_ID,
        chainName: "Hardhat Local",
        rpcUrls: ["http://127.0.0.1:8545"],
        nativeCurrency: {
          name: "ETH",
          symbol: "ETH",
          decimals: 18
        }
      }]
    });
  }

  return new BrowserProvider(window.ethereum).getSigner();
}

const getMessage = (err) =>
  err.response
    ? errorText(err)
    : err.reason ||
      err.info?.error?.message ||
      err.error?.message ||
      err.shortMessage ||
      err.message ||
      "Something went wrong.";

export default function Blockchain() {
  const { id } = useParams();

  const [asset, setAsset] = useState(null);
  const [chain, setChain] = useState(null);
  const [history, setHistory] = useState([]);
  const [newOwner, setNewOwner] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const list = (await api.get("/assets")).data;
      const selected = list.find(
        (a) => String(a.id) === String(id)
      );

      if (!selected) {
        setAsset(null);
        setChain(null);
        throw new Error("Asset not found in your account.");
      }

      setAsset(selected);

      const chainResult = await api.get(
        `/blockchain/asset/${id}`
      );

      setChain(chainResult.data);

      if (chainResult.data.registered) {
        const historyResult = await api.get(
          `/blockchain/history/${id}`
        );
        setHistory(historyResult.data);
      } else {
        setHistory([]);
      }
    } catch (err) {
      setError(getMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const run = async (label, action) => {
    setBusy(true);
    setError("");
    setInfo("");

    try {
      const signer = await connectWallet();
      const { data } = await api.get("/blockchain/contract");

      const contract = new Contract(
        data.address,
        data.abi,
        signer
      );

      const tx = await action(contract);

      setInfo("Transaction submitted. Waiting for confirmation...");

      await api.post("/blockchain/record", {
        asset_id: asset.id,
        tx_hash: tx.hash
      });

      setInfo(`${label} completed successfully!`);
      await load();
    } catch (err) {
      setError(getMessage(err));
      setInfo("");
    } finally {
      setBusy(false);
    }
  };

  const register = async () => {
    if (!asset) return;

    setBusy(true);
    setError("");
    setInfo("");

    try {
      const { data: current } = await api.get(
        `/blockchain/asset/${id}`
      );

      setChain(current);

      if (current.registered) {
        setInfo("This asset is already registered on the blockchain.");
        await load();
        return;
      }

      const signer = await connectWallet();
      const { data } = await api.get("/blockchain/contract");

      const contract = new Contract(
        data.address,
        data.abi,
        signer
      );

      let cid = "";

      try {
        cid = (await api.post(`/ipfs/${asset.id}`)).data.cid;
      } catch {
        cid = "";
      }

      const tx = await contract.registerAsset(
        "0x" + asset.sha256,
        cid
      );

      setInfo("Registration submitted. Waiting for confirmation...");

      await api.post("/blockchain/record", {
        asset_id: asset.id,
        tx_hash: tx.hash
      });

      setInfo("Asset successfully registered on the blockchain!");
      await load();
    } catch (err) {
      setError(getMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const transfer = () => {
    if (!isAddress(newOwner)) {
      setError("Enter a valid Ethereum wallet address.");
      return;
    }

    run("Ownership transfer", async (contract) => {
      const hash = "0x" + asset.sha256;

      await contract.transferOwnership.staticCall(
        hash,
        newOwner
      );

      return contract.transferOwnership(hash, newOwner);
    });
  };

  if (loading) {
    return (
      <div className="chain-loading">
        <div className="chain-spinner" />
        <h4>Loading blockchain details</h4>
        <p>Please wait while we retrieve your asset records.</p>
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="chain-error">
        <strong>Asset unavailable</strong>
        <p>{error || "Asset not found."}</p>
        <button onClick={load}>Try Again</button>
      </div>
    );
  }

  const registered = chain?.registered === true;

  return (
    <div className="chain-page">

      <div className="chain-heading">
        <div>
          <span className="chain-eyebrow">
            OWNERSHIP LEDGER / BLOCKCHAIN
          </span>
          <h2>Blockchain Details</h2>
          <p>Manage and inspect your digital asset's on-chain ownership.</p>
        </div>

        <div className={`chain-status ${registered ? "registered" : "pending"}`}>
          <span className="chain-status-dot" />
          {registered ? "Registered on Blockchain" : "Not Registered"}
        </div>
      </div>

      {error && (
        <div className="chain-alert error">
          <strong>Transaction or loading error</strong>
          <p>{error}</p>
        </div>
      )}

      {info && (
        <div className="chain-alert info">
          <strong>Update</strong>
          <p>{info}</p>
        </div>
      )}

      <section className="chain-asset-card">
        <div className="chain-asset-top">
          <div>
            <span className="chain-label">DIGITAL ASSET</span>
            <h3>{asset.file_name}</h3>
            <p>Asset ID: #{asset.id}</p>
          </div>
          <div className="chain-asset-icon">◆</div>
        </div>

        <div className="chain-hash">
          <span>SHA-256 FINGERPRINT</span>
          <p>{asset.sha256}</p>
        </div>
      </section>

      {!registered && (
        <section className="chain-action-card">
          <div className="chain-action-icon">⛓</div>
          <div className="chain-action-content">
            <span className="chain-label">NEXT STEP</span>
            <h3>Register on Blockchain</h3>
            <p>
              Register this asset's digital fingerprint and ownership
              information using your connected MetaMask wallet.
            </p>
            <button
              className="chain-primary-btn"
              disabled={busy}
              onClick={register}
            >
              {busy ? "Processing transaction..." : "Connect Wallet & Register →"}
            </button>
          </div>
        </section>
      )}

      {registered && (
        <>
          <section className="chain-section-card">
            <div className="chain-section-heading">
              <div>
                <span className="chain-eyebrow">ON-CHAIN RECORD</span>
                <h3>Registration Details</h3>
              </div>
              <span className="chain-confirmed">✓ Confirmed</span>
            </div>

            <div className="chain-details-grid">
              <div className="chain-detail-box">
                <span>Current Owner</span>
                <p>{chain.owner || "Not available"}</p>
              </div>

              <div className="chain-detail-box">
                <span>Original Owner</span>
                <p>{chain.original_owner || "Not available"}</p>
              </div>

              <div className="chain-detail-box">
                <span>Registration Time</span>
                <p>
                  {chain.registered_at
                    ? new Date(
                        Number(chain.registered_at) * 1000
                      ).toLocaleString()
                    : "Not available"}
                </p>
              </div>

              <div className="chain-detail-box">
                <span>IPFS Content Identifier</span>
                {chain.cid ? (
                  <a
                    href={`https://ipfs.io/ipfs/${encodeURIComponent(chain.cid)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {chain.cid}
                  </a>
                ) : (
                  <p>Not available</p>
                )}
              </div>
            </div>
          </section>

          <section className="chain-section-card">
            <div className="chain-section-heading">
              <div>
                <span className="chain-eyebrow">ASSET MANAGEMENT</span>
                <h3>Transfer Ownership</h3>
              </div>
              <div className="chain-transfer-icon">↗</div>
            </div>

            <p className="chain-muted">
              Transfer this asset to another Ethereum wallet.
              Only the current owner's wallet can authorize the transfer.
            </p>

            <label className="chain-input-label" htmlFor="new-owner">
              New Owner Wallet Address
            </label>

            <input
              id="new-owner"
              className="chain-owner-input"
              placeholder="0x..."
              value={newOwner}
              disabled={busy}
              onChange={(e) => setNewOwner(e.target.value)}
            />

            <button
              className="chain-secondary-btn"
              disabled={busy || !newOwner.trim()}
              onClick={transfer}
            >
              {busy ? "Processing..." : "Transfer Ownership"}
            </button>
          </section>

          <section className="chain-section-card">
            <div className="chain-section-heading">
              <div>
                <span className="chain-eyebrow">TRANSACTION RECORDS</span>
                <h3>Ownership History</h3>
              </div>
              <span className="chain-history-count">
                {history.length} {history.length === 1 ? "Event" : "Events"}
              </span>
            </div>

            {history.length === 0 ? (
              <div className="chain-empty">
                <span>◷</span>
                <strong>No ownership events found</strong>
                <p>Transaction history will appear here when available.</p>
              </div>
            ) : (
              <div className="chain-table-wrap">
                <table className="chain-table">
                  <thead>
                    <tr>
                      <th>Event</th>
                      <th>From</th>
                      <th>To</th>
                      <th>Block</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((item) => (
                      <tr key={item.tx_hash}>
                        <td>
                          <span className="chain-event-tag">
                            {item.event}
                          </span>
                        </td>
                        <td className="chain-address">{item.from || "—"}</td>
                        <td className="chain-address">{item.to || "—"}</td>
                        <td>{item.block ?? "—"}</td>
                        <td>
                          {item.timestamp
                            ? new Date(
                                Number(item.timestamp) * 1000
                              ).toLocaleString()
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      <button
        className="chain-refresh-btn"
        disabled={loading || busy}
        onClick={load}
      >
        ↻ Refresh Blockchain Details
      </button>

      <p className="chain-network-note">
        Network: Hardhat Local · Chain ID: 31337
      </p>
    </div>
  );
}
