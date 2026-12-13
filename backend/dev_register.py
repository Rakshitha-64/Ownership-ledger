import json
import sys
from pathlib import Path

from web3 import Web3
from database import SessionLocal
from models.asset import Asset
from routes.ipfs import IPFSRecord

asset_id = int(sys.argv[1])
data = json.loads((Path(__file__).parent / "contract.json").read_text())
w3 = Web3(Web3.HTTPProvider("http://127.0.0.1:8545"))
contract = w3.eth.contract(address=data["address"], abi=data["abi"])

db = SessionLocal()
asset = db.get(Asset, asset_id)
ipfs = db.get(IPFSRecord, asset_id)
cid = ipfs.cid if ipfs else ""

tx = contract.functions.registerAsset(
    bytes.fromhex(asset.sha256), cid
).transact({"from": w3.eth.accounts[0]})
w3.eth.wait_for_transaction_receipt(tx)
print("Transaction hash:", w3.to_hex(tx))