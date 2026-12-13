from fastapi import FastAPI
from database import Base, engine
from models.user import User
from models.asset import Asset
from routes.auth import router as auth_router
from routes.assets import router as assets_router
from routes.analysis import router as analysis_router
from routes.ipfs import router as ipfs_router
from routes.blockchain import router as blockchain_router
from routes.verification import router as verification_router
from fastapi.middleware.cors import CORSMiddleware
from routes.admin import router as admin_router



Base.metadata.create_all(bind=engine)
app = FastAPI(title="Ownership Ledger API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"], allow_headers=["*"])
app.include_router(auth_router)
app.include_router(assets_router)
app.include_router(analysis_router)
app.include_router(ipfs_router)
app.include_router(blockchain_router)
app.include_router(verification_router)
app.include_router(admin_router)


@app.get("/api/health")
def health():
    return {"status": "ok"}