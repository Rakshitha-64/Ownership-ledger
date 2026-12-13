import json
import os
from datetime import datetime, timezone
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import Column, DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Session
from web3 import Web3
from web3.logs import DISCARD

from database import Base, get_db
from models.asset import Asset
from security.auth import current_user

router = APIRouter(prefix="/api/blockchain", tags=["Blockchain"])
CHAIN_URL = os.getenv("CHAIN_RPC_URL", "http://127.0.0.1:8545")
CONTRACT_FILE = Path(__file__).parent.parent / "contract.json"


class BlockchainTx(Base):
    __tablename__ = "blockchain_transactions"
    id = Column(Integer, primary_key=True)
    asset_id = Column(Integer, ForeignKey("assets.id"), index=True)
    tx_hash = Column(String, unique=True, nullable=False)
    event = Column(String, nullable=False)
    wallet = Column(String, nullable=False)
    block_number = Column(Integer)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class RecordData(BaseModel):
    asset_id: int
    tx_hash: str = Field(pattern=r"^0x[0-9a-fA-F]{64}$")


def get_contract():
    try:
        data = json.loads(CONTRACT_FILE.read_text())
        w3 = Web3(Web3.HTTPProvider(CHAIN_URL, request_kwargs={"timeout": 10}))
        if not w3.is_connected():
            raise ConnectionError()
        return w3, w3.eth.contract(address=data["address"], abi=data["abi"])
    except Exception:
        raise HTTPException(503, "Blockchain unavailable. Start the node "
                                 "and deploy the contract.")


def my_asset(asset_id, user, db):
    asset = db.get(Asset, asset_id)
    if not asset or asset.owner_id != user.id:
        raise HTTPException(404, "Asset not found")
    return asset


@router.post("/record")
def record(data: RecordData, user=Depends(current_user),
           db: Session = Depends(get_db)):
    """Check a transaction on the chain, then save it in the database."""
    asset = my_asset(data.asset_id, user, db)
    w3, c = get_contract()
    try:
        receipt = w3.eth.wait_transaction_receipt(data.tx_hash, timeout=30)
    except Exception:
        raise HTTPException(404, "Transaction not found on the blockchain")
    if receipt["status"] != 1:
        raise HTTPException(400, "Transaction failed on the blockchain")
    if db.query(BlockchainTx).filter_by(tx_hash=data.tx_hash).first():
        raise HTTPException(409, "Transaction already recorded")

    file_hash = bytes.fromhex(asset.sha256)
    found = None
    for name in ("AssetRegistered", "OwnershipTransferred"):
        event = getattr(c.events, name)()
        for e in event.process_receipt(receipt, errors=DISCARD):
            if e["address"] == c.address and e["args"]["fileHash"] == file_hash:
                wallet = (e["args"]["owner"] if name == "AssetRegistered"
                          else e["args"]["to"])
                found = (name, wallet)
    if not found:
        raise HTTPException(400, "This transaction is not for this asset")

    row = BlockchainTx(asset_id=asset.id, tx_hash=data.tx_hash,
                       event=found[0], wallet=found[1],
                       block_number=receipt["blockNumber"])
    db.add(row)
    db.commit()
    return {"asset_id": asset.id, "event": found[0], "wallet": found[1],
            "tx_hash": data.tx_hash, "block": row.block_number}


@router.get("/asset/{asset_id}")
def on_chain(asset_id: int, user=Depends(current_user),
             db: Session = Depends(get_db)):
    """Read the ownership record directly from the blockchain."""
    asset = my_asset(asset_id, user, db)
    _, c = get_contract()
    file_hash = bytes.fromhex(asset.sha256)
    if not c.functions.isRegistered(file_hash).call():
        return {"registered": False}
    owner, original, registered_at, cid = (
        c.functions.getAsset(file_hash).call())
    return {"registered": True, "owner": owner, "original_owner": original,
            "registered_at": registered_at, "cid": cid}
def chain_logs(event, file_hash):
    try:
        return event.get_logs(from_block=0,
                              argument_filters={"fileHash": file_hash})
    except TypeError:  # older web3 versions use another name
        return event.get_logs(fromBlock=0,
                              argument_filters={"fileHash": file_hash})


@router.get("/history/{asset_id}")
def history(asset_id: int, user=Depends(current_user),
            db: Session = Depends(get_db)):
    """Registration and transfers, read from blockchain events."""
    asset = my_asset(asset_id, user, db)
    w3, c = get_contract()
    h = bytes.fromhex(asset.sha256)
    items = []
    for e in chain_logs(c.events.AssetRegistered(), h):
        items.append({"event": "AssetRegistered", "from": None,
                      "to": e["args"]["owner"],
                      "timestamp": e["args"]["timestamp"],
                      "block": e["blockNumber"],
                      "tx_hash": w3.to_hex(e["transactionHash"])})
    for e in chain_logs(c.events.OwnershipTransferred(), h):
        items.append({"event": "OwnershipTransferred",
                      "from": e["args"]["from"], "to": e["args"]["to"],
                      "timestamp": e["args"]["timestamp"],
                      "block": e["blockNumber"],
                      "tx_hash": w3.to_hex(e["transactionHash"])})
    return sorted(items, key=lambda i: i["block"])
@router.get("/contract")
def contract_info():
    """Address and ABI so the browser wallet can use the contract."""
    try:
        data = json.loads(CONTRACT_FILE.read_text())
    except Exception:
        raise HTTPException(503, "Contract not deployed")
    return {"address": data["address"], "abi": data["abi"]}