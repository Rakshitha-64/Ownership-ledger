from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, ForeignKey, Integer, String
from database import Base


class Asset(Base):
    __tablename__ = "assets"
    id = Column(Integer, primary_key=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    file_name = Column(String, nullable=False)
    stored_name = Column(String, nullable=False)
    file_type = Column(String, nullable=False)
    file_size = Column(Integer, nullable=False)
    sha256 = Column(String, unique=True, index=True, nullable=False)
    description = Column(String, default="")
    license = Column(String, default="")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class DuplicateLog(Base):
    __tablename__ = "duplicate_logs"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, index=True)
    matched_asset_id = Column(Integer)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))