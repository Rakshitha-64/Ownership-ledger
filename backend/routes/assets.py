import hashlib
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from database import get_db
from models.asset import Asset, DuplicateLog
from security.auth import current_user

router = APIRouter(prefix="/api/assets", tags=["Assets"])
UPLOAD_DIR = Path(__file__).parent.parent / "uploads"
MAX_SIZE = 50 * 1024 * 1024  # 50 MB
# The first bytes each file type should have
SIGNATURES = {".png": b"\x89PNG", ".jpg": b"\xff\xd8\xff",
              ".jpeg": b"\xff\xd8\xff", ".pdf": b"%PDF-",
              ".mp4": b"ftyp", ".txt": b""}


def public(a):
    return {"id": a.id, "file_name": a.file_name, "file_type": a.file_type,
            "file_size": a.file_size, "sha256": a.sha256,
            "description": a.description, "license": a.license,
            "uploaded_at": a.created_at}


@router.post("/upload", status_code=201)
def upload(file: UploadFile = File(...),
           description: str = Form("", max_length=500),
           license: str = Form("", max_length=100),
           user=Depends(current_user), db: Session = Depends(get_db)):
    name = Path(file.filename).name  # strips any folder path
    ext = Path(name).suffix.lower()
    if ext not in SIGNATURES:
        raise HTTPException(415, "File type not allowed")

    path = UPLOAD_DIR / (uuid4().hex + ext)  # safe random name
    sha, size = hashlib.sha256(), 0
    try:
        with path.open("wb") as out:
            while chunk := file.file.read(1024 * 1024):
                start = 4 if ext == ".mp4" else 0
                if size == 0 and not chunk[start:].startswith(SIGNATURES[ext]):
                    raise HTTPException(415, "Content does not match type")
                size += len(chunk)
                if size > MAX_SIZE:
                    raise HTTPException(413, "File is larger than 50 MB")
                sha.update(chunk)
                out.write(chunk)
        if size == 0:
            raise HTTPException(400, "File is empty")

        match = db.query(Asset).filter(Asset.sha256 == sha.hexdigest()).first()
        if match:
            db.add(DuplicateLog(user_id=user.id, matched_asset_id=match.id))
            db.commit()
            raise HTTPException(409, f"EXACT DUPLICATE of asset {match.id}")

        asset = Asset(owner_id=user.id, file_name=name, stored_name=path.name,
                      file_type=ext, file_size=size, sha256=sha.hexdigest(),
                      description=description, license=license)
        db.add(asset)
        db.commit()
    except Exception:
        path.unlink(missing_ok=True)  # remove rejected files
        raise
    return public(asset)


@router.get("")
def my_assets(user=Depends(current_user), db: Session = Depends(get_db)):
    return [public(a) for a in db.query(Asset).filter(Asset.owner_id == user.id)]