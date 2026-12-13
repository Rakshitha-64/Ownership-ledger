from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import Column, Float, ForeignKey, Integer, String
from sqlalchemy.orm import Session

from database import Base, get_db
from models.asset import Asset
from routes.assets import UPLOAD_DIR
from security.auth import current_user
from services import analysis as ai

router = APIRouter(prefix="/api/analysis", tags=["AI Analysis"])
THRESHOLDS = {"image": 0.84, "text": 0.60}  # change these to tune


class AIAnalysis(Base):
    __tablename__ = "ai_analysis"
    asset_id = Column(Integer, ForeignKey("assets.id"), primary_key=True)
    classification = Column(String)
    score = Column(Float)
    match_id = Column(Integer)
    method = Column(String)


@router.post("/{asset_id}")
def analyze(asset_id: int, user=Depends(current_user),
            db: Session = Depends(get_db)):
    asset = db.get(Asset, asset_id)
    if not asset or asset.owner_id != user.id:
        raise HTTPException(404, "Asset not found")

    kind = ("image" if asset.file_type in ai.IMAGES else
            "text" if asset.file_type in ai.TEXTS else None)
    score, match_id, method = 0.0, None, "SHA-256 only"
    note = "Similarity analysis is not available for this file type."

    if kind:
        types = ai.IMAGES if kind == "image" else ai.TEXTS
        older = db.query(Asset).filter(Asset.id < asset.id,
                                       Asset.file_type.in_(types)).all()
        method = "pHash" if kind == "image" else "TF-IDF + cosine"
        note = "A score is an indicator, not proof of copying."
        path = UPLOAD_DIR / asset.stored_name
        try:
            if kind == "image":
                scores = [ai.image_score(path, UPLOAD_DIR / a.stored_name)
                          for a in older]
            else:
                text = ai.read_text(path)
                if not text.strip():
                    raise ValueError("no text found")
                scores = ai.text_scores(text, [
                    ai.read_text(UPLOAD_DIR / a.stored_name)
                    for a in older]) if older else []
        except Exception as error:
            raise HTTPException(422, f"Could not analyze: {error}")
        if len(scores):
            best = max(range(len(scores)), key=lambda i: scores[i])
            score, match_id = float(scores[best]), older[best].id

    similar = kind is not None and score >= THRESHOLDS[kind]
    result = {"classification": "POTENTIALLY SIMILAR" if similar
              else "NEW ASSET",
              "score": round(score, 3),
              "match_id": match_id if similar else None, "method": method}
    db.merge(AIAnalysis(asset_id=asset.id, **result))
    db.commit()
    return {**result, "exact_duplicate": False, "note": note}