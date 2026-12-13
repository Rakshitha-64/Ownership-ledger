import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { BrowserProvider, Contract, isAddress } from "ethers";
import api, { errorText } from "../api";

const CHAIN_ID = "0x7a69"; // 31337, the local Hardhat chain

// Connect MetaMask and make sure it is on the local chain
async function connectWallet() {
  if (!window.ethereum) {
    throw new Error("MetaMask is not installed in this browser.");
  }
  await window.ethereum.request({ method: "eth_requestAccounts" });
  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain", params: [{ chainId: CHAIN_ID }] });
  } catch (e) {
    if (e.code !== 4902) throw e;
    await window.ethereum.request({
      method: "wallet_addEthereumChain",
      params: [{ chainId: CHAIN_ID, chainName: "Hardhat Local",
                 rpcUrls: ["http://127.0.0.1:8545"],
                 nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 } }] });
  }
  return new BrowserProvider(window.ethereum).getSigner();
}

const message = (err) =>
  err.response
    ? errorText(err)
    : err.reason || err.info?.error?.message || err.error?.message ||
      err.shortMessage || err.message;
export default function Blockchain() {
  const { id } = useParams();
  const [asset, setAsset] = useState(null);
  const [chain, setChain] = useState(null);
  const [history, setHistory] = useState([]);
  const [newOwner, setNewOwner] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const load = useCallback(async () => {
    try {
      const list = (await api.get("/assets")).data;
      setAsset(list.find((a) => String(a.id) === id) || null);
      setChain((await api.get(`/blockchain/asset/${id}`)).data);
      setHistory((await api.get(`/blockchain/history/${id}`)).data);
    } catch (err) {
      setError(message(err));
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  // Send a transaction from the wallet, then save it in the database
  const run = async (label, action) => {
    setBusy(true);
    setError("");
    setInfo("");
    try {
      const signer = await connectWallet();
      const { data } = await api.get("/blockchain/contract");
      const contract = new Contract(data.address, data.abi, signer);
      const tx = await action(contract);
      setInfo("Transaction sent. Waiting for confirmation...");
      await api.post("/blockchain/record",
                     { asset_id: asset.id, tx_hash: tx.hash });
      setInfo(`${label} confirmed on the blockchain.`);
      await load();
    } catch (err) {
      setInfo("");
      setError(message(err));
    }
    setBusy(false);
  };

  const register = () => run("Registration", async (c) => {
    let cid = "";
    try {
      cid = (await api.post(`/ipfs/${asset.id}`)).data.cid;
    } catch { /* IPFS is off: register without a CID */ }
    return c.registerAsset("0x" + asset.sha256, cid);
  });

  const transfer = () => {
  if (!isAddress(newOwner)) return setError("Enter a valid wallet address");
  run("Transfer", async (c) => {
    const hash = "0x" + asset.sha256;
    await c.transferOwnership.staticCall(hash, newOwner); // dry run first
    return c.transferOwnership(hash, newOwner);
  });
};

  if (!asset) {
    return error
      ? <div className="alert alert-danger">{error}</div>
      : <p>Loading...</p>;
  }

  return (
    <div className="card p-4">
      <h4>Blockchain record: {asset.file_name} (ID {asset.id})</h4>
      <p className="mb-1"><b>SHA-256:</b></p>
      <p className="hash">{asset.sha256}</p>
      {error && <div className="alert alert-danger">{error}</div>}
      {info && <div className="alert alert-info">{info}</div>}

      {chain && !chain.registered && (
        <>
          <p>This file is not registered yet. Registering records the hash,
             your wallet address and a block timestamp on the blockchain.</p>
          <button className="btn btn-primary" disabled={busy} onClick={register}>
            {busy ? "Working..." : "Connect wallet and register"}
          </button>
        </>
      )}

      {chain?.registered && (
        <>
          <div className="alert alert-success">Registered on the blockchain</div>
          <p className="mb-1"><b>Current owner:</b> <span className="hash">{chain.owner}</span></p>
          <p className="mb-1"><b>Original owner:</b> <span className="hash">{chain.original_owner}</span></p>
          <p className="mb-1"><b>IPFS CID:</b> <span className="hash">{chain.cid || "none"}</span></p>
          <hr />
          <h6>Transfer ownership</h6>
          <p className="text-muted small">Only the current owner's wallet can
             do this. The wallet must be the one selected in MetaMask.</p>
          <div className="input-group mb-3">
            <input className="form-control" placeholder="New owner wallet 0x..."
                   value={newOwner} onChange={(e) => setNewOwner(e.target.value)} />
            <button className="btn btn-outline-primary" disabled={busy}
                    onClick={transfer}>Transfer</button>
          </div>
          <h6>Ownership history</h6>
          <div className="table-responsive">
            <table className="table table-sm">
              <thead><tr><th>Event</th><th>To</th><th>Block time</th>
                         <th>Transaction</th></tr></thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.tx_hash}>
                    <td>{h.event}</td>
                    <td className="hash">{h.to}</td>
                    <td>{new Date(h.timestamp * 1000).toLocaleString()}</td>
                    <td className="hash">{h.tx_hash}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}