import os

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker


db_url = os.getenv("DATABASE_URL")
if not db_url:
    raise RuntimeError(
        "DATABASE_URL is not set. Set it to your PostgreSQL connection URL before starting the API."
    )

engine = create_engine(db_url, pool_pre_ping=True)
session = sessionmaker(autocommit=False, autoflush=False, bind=engine)
