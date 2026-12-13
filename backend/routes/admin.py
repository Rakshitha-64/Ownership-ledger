from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from database import get_db
from models.asset import Asset, DuplicateLog
from models.user import User
from routes.analysis import AIAnalysis
from routes.blockchain import BlockchainTx
from routes.verification import VerificationLog
from security.auth import current_user

router = APIRouter(prefix="/api/admin", tags=["Admin"])


def admin_only(user: User = Depends(current_user)):
    if user.role != "admin":
        raise HTTPException(403, "Administrators only")
    return user


def count(db, model, *conditions):
    column = model.id if hasattr(model, "id") else model.asset_id
    return db.query(func.count(column)).filter(*conditions).scalar()


@router.get("/dashboard")
def dashboard(admin=Depends(admin_only), db: Session = Depends(get_db)):
    recent = []

    def add(rows, label, text):
        for r in rows:
            recent.append({"time": r.created_at, "action": label,
                           "detail": text(r)})

    def last(model):
        return (db.query(model).order_by(model.created_at.desc())
                .limit(6).all())

    add(last(User), "User registered", lambda r: r.name)
    add(last(Asset), "Asset uploaded", lambda r: r.file_name)
    add(last(DuplicateLog), "Exact duplicate blocked",
        lambda r: f"matches asset {r.matched_asset_id}")
    add(last(BlockchainTx), "Blockchain event",
        lambda r: f"{r.event} (asset {r.asset_id})")
    add(last(VerificationLog), "File verified", lambda r: r.result)
    recent.sort(key=lambda x: x["time"], reverse=True)
    for item in recent:
        item["time"] = item["time"].isoformat() + "Z"

    return {
        "users": count(db, User),
        "assets": count(db, Asset),
        "registrations": count(db, BlockchainTx,
                               BlockchainTx.event == "AssetRegistered"),
        "transfers": count(db, BlockchainTx,
                           BlockchainTx.event == "OwnershipTransferred"),
        "exact_duplicates": count(db, DuplicateLog),
        "potentially_similar": count(
            db, AIAnalysis, AIAnalysis.classification == "POTENTIALLY SIMILAR"),
        "verifications": count(db, VerificationLog),
        "recent": recent[:10],
    }