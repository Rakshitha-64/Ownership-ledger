import hashlib
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy import Column, DateTime, Integer, String
from sqlalchemy.orm import Session

from database import Base, get_db
from models.asset import Asset
from routes.analysis import THRESHOLDS
from routes.assets import MAX_SIZE, SIGNATURES, UPLOAD_DIR
from routes.blockchain import get_contract
from security.auth import current_user
from services import analysis as ai

router = APIRouter(prefix="/api/verification", tags=["Verification"])


class VerificationLog(Base):
    __tablename__ = "verification_logs"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, index=True)
    sha256 = Column(String)
    result = Column(String)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


def chain_lookup(file_hash):
    """On-chain record, None if not registered, "unavailable" if no chain."""
    try:
        _, c = get_contract()
        h = bytes.fromhex(file_hash)
        if not c.functions.isRegistered(h).call():
            return None
        owner, original, ts, cid = c.functions.getAsset(h).call()
        return {"owner": owner, "original_owner": original,
                "registered_at": ts, "cid": cid}
    except Exception:
        return "unavailable"


def find_similar(path, ext, db):
    kind = ("image" if ext in ai.IMAGES else
            "text" if ext in ai.TEXTS else None)
    if not kind:
        return None
    types = ai.IMAGES if kind == "image" else ai.TEXTS
    others = db.query(Asset).filter(Asset.file_type.in_(types)).all()
    if not others:
        return None
    try:
        if kind == "image":
            method = "pHash"
            scores = [ai.image_score(path, UPLOAD_DIR / a.stored_name)
                      for a in others]
        else:
            method = "TF-IDF + cosine"
            text = ai.read_text(path)
            if not text.strip():
                return None
            scores = ai.text_scores(text, [
                ai.read_text(UPLOAD_DIR / a.stored_name) for a in others])
    except Exception:
        return None
    best = max(range(len(scores)), key=lambda i: scores[i])
    if scores[best] < THRESHOLDS[kind]:
        return None
    return {"asset_id": others[best].id,
            "score": round(float(scores[best]), 3), "method": method}


@router.post("/verify")
def verify(file: UploadFile = File(...), user=Depends(current_user),
           db: Session = Depends(get_db)):
    ext = Path(file.filename or "").suffix.lower()
    if ext not in SIGNATURES:
        raise HTTPException(415, "File type not allowed")
    tmp = UPLOAD_DIR / ("verify_" + uuid4().hex + ext)
    sha, size = hashlib.sha256(), 0
    try:
        with tmp.open("wb") as out:
            while chunk := file.file.read(1024 * 1024):
                size += len(chunk)
                if size > MAX_SIZE:
                    raise HTTPException(413, "File is larger than 50 MB")
                sha.update(chunk)
                out.write(chunk)
        if size == 0:
            raise HTTPException(400, "File is empty")
        digest = sha.hexdigest()

        chain = chain_lookup(digest)
        match = db.query(Asset).filter(Asset.sha256 == digest).first()
        similar = None
        if isinstance(chain, dict):
            result = "REGISTERED EXACT MATCH"
        elif match and chain == "unavailable":
            result = "BLOCKCHAIN RECORD UNAVAILABLE"
        elif match:
            result = "EXACT FILE MATCH, NOT REGISTERED ON BLOCKCHAIN"
        else:
            similar = find_similar(tmp, ext, db)
            result = ("POTENTIALLY SIMILAR CONTENT FOUND" if similar
                      else "NO EXACT MATCH FOUND")

        db.add(VerificationLog(user_id=user.id, sha256=digest, result=result))
        db.commit()
        return {
            "result": result, "sha256": digest,
            "blockchain_checked": chain != "unavailable",
            "blockchain": chain if isinstance(chain, dict) else None,
            "asset_id": match.id if match else None,
            "similar": similar,
            "note": "Exact matching compares SHA-256. Similarity scores "
                    "are indicators, not proof of copying or authorship."}
    finally:
        tmp.unlink(missing_ok=True)