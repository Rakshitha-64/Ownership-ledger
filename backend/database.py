from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# The database file is created inside the backend folder
DB_PATH = Path(__file__).parent / "ledger.db"
engine = create_engine(f"sqlite:///{DB_PATH}",
                       connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()  # all tables inherit from this


# Gives each request its own database session, then closes it
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()