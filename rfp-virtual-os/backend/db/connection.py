import psycopg2
import psycopg2.extras  # enables dict-style cursor
from config import DB_CONFIG


def get_connection():
    """
    Opens and returns a new PostgreSQL connection using settings from config.py.
    Caller is responsible for closing the connection (use with `with` or explicit .close()).
    Raises psycopg2.OperationalError if the DB is unreachable.
    """
    conn = psycopg2.connect(**DB_CONFIG)
    return conn


def init_db():
    """
    Creates the required tables if they don't already exist.
    Call this once at application startup.

    Tables created:
        sources     – stores RFP source URLs to be processed
        rfp_outputs – stores the processed JSON results per RFP
    """
    create_sources = """
        CREATE TABLE IF NOT EXISTS sources (
            id  SERIAL PRIMARY KEY,
            url TEXT NOT NULL
        );
    """

    create_rfp_outputs = """
        CREATE TABLE IF NOT EXISTS rfp_outputs (
            id          SERIAL PRIMARY KEY,
            rfp_id      TEXT        NOT NULL,
            source_url  TEXT        NOT NULL,
            output_json JSONB,
            created_at  TIMESTAMP   DEFAULT CURRENT_TIMESTAMP
        );
    """

    try:
        conn = get_connection()
        with conn:                          # auto-commit / rollback on error
            with conn.cursor() as cur:
                cur.execute(create_sources)
                cur.execute(create_rfp_outputs)
        conn.close()
        print("[DB] Tables initialised successfully.")
    except psycopg2.Error as e:
        print(f"[DB] Error during init_db: {e}")
        raise
