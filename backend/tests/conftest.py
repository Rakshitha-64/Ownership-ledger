import os

os.environ.setdefault("SECRET_KEY", "test-secret-key-for-unit-tests-0123456789")

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from database import Base, get_db
from main import app


@pytest.fixture()
def Session():
    """A fresh, empty database in memory for every test."""
    engine = create_engine("sqlite://", poolclass=StaticPool,
                           connect_args={"check_same_thread": False})
    Base.metadata.create_all(engine)
    return sessionmaker(bind=engine)


@pytest.fixture()
def client(Session, tmp_path, monkeypatch):
    def override_get_db():
        db = Session()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    # Uploaded files go to a temporary folder, not the real one
    for module in ("assets", "analysis", "ipfs", "verification"):
        monkeypatch.setattr(f"routes.{module}.UPLOAD_DIR", tmp_path)
    # By default no file is registered on the blockchain
    monkeypatch.setattr("routes.verification.chain_lookup", lambda h: None)
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()