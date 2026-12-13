import requests
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import Column, ForeignKey, Integer, String
from sqlalchemy.orm import Session

from database import Base, get_db
from models.asset import Asset
from routes.assets import UPLOAD_DIR
from security.auth import current_user

router = APIRouter(prefix="/api/ipfs", tags=["IPFS"])
IPFS_API = "http://127.0.0.1:5001/api/v0/add"  # your local node


class IPFSRecord(Base):
    __tablename__ = "ipfs_records"
    asset_id = Column(Integer, ForeignKey("assets.id"), primary_key=True)
    cid = Column(String, nullable=False)


@router.post("/{asset_id}")
def store(asset_id: int, user=Depends(current_user),
          db: Session = Depends(get_db)):
    asset = db.get(Asset, asset_id)
    if not asset or asset.owner_id != user.id:
        raise HTTPException(404, "Asset not found")
    try:
        with (UPLOAD_DIR / asset.stored_name).open("rb") as f:
            r = requests.post(IPFS_API, params={"cid-version": 1},
                              files={"file": f}, timeout=60)
        r.raise_for_status()
        cid = r.json()["Hash"]  # the real CID returned by IPFS
    except requests.RequestException:
        raise HTTPException(503, "IPFS unavailable. File NOT stored on IPFS.")
    db.merge(IPFSRecord(asset_id=asset.id, cid=cid))
    db.commit()
    return {"asset_id": asset.id, "cid": cid}