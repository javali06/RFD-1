import json
import psycopg2
import psycopg2.extras
from db.connection import get_connection


# ─── Sources ──────────────────────────────────────────────────────────────────

def get_all_sources():
    """
    Fetches every row from the `sources` table.

    Returns:
        list[dict]: e.g. [{"id": 1, "url": "https://example.com/rfp1"}, ...]
        Returns an empty list if the table is empty or on error.
    """
    query = "SELECT id, url FROM sources ORDER BY id;"
    try:
        conn = get_connection()
        with conn:
            with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
                cur.execute(query)
                rows = cur.fetchall()
        conn.close()
        return [dict(row) for row in rows]
    except psycopg2.Error as e:
        print(f"[DB] get_all_sources error: {e}")
        return []


def insert_source(url: str):
    """
    Inserts a new URL into the `sources` table.

    Args:
        url: The source URL string to persist.

    Returns:
        int | None: The new row's id, or None on failure.
    """
    query = "INSERT INTO sources (url) VALUES (%s) RETURNING id;"
    try:
        conn = get_connection()
        with conn:
            with conn.cursor() as cur:
                cur.execute(query, (url,))
                new_id = cur.fetchone()[0]
        conn.close()
        return new_id
    except psycopg2.Error as e:
        print(f"[DB] insert_source error: {e}")
        return None


# ─── RFP Outputs ──────────────────────────────────────────────────────────────

def insert_rfp_output(rfp_id: str, source_url: str, output_json: dict):
    """
    Persists one agent result into the `rfp_outputs` table.

    Args:
        rfp_id:      Unique identifier string for this RFP.
        source_url:  The URL that was processed.
        output_json: The full result payload (stored as JSONB).

    Returns:
        int | None: The new row's id, or None on failure.
    """
    query = """
        INSERT INTO rfp_outputs (rfp_id, source_url, output_json)
        VALUES (%s, %s, %s)
        RETURNING id;
    """
    try:
        conn = get_connection()
        with conn:
            with conn.cursor() as cur:
                cur.execute(query, (rfp_id, source_url, json.dumps(output_json)))
                new_id = cur.fetchone()[0]
        conn.close()
        return new_id
    except psycopg2.Error as e:
        print(f"[DB] insert_rfp_output error: {e}")
        return None


def get_all_rfp_outputs():
    """
    Retrieves all rows from `rfp_outputs`, newest first.

    Returns:
        list[dict]: Each dict has keys: id, rfp_id, source_url, output_json, created_at.
    """
    query = """
        SELECT id, rfp_id, source_url, output_json, created_at
        FROM rfp_outputs
        ORDER BY created_at DESC;
    """
    try:
        conn = get_connection()
        with conn:
            with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
                cur.execute(query)
                rows = cur.fetchall()
        conn.close()
        # Convert datetime to ISO string so it's JSON-serialisable
        results = []
        for row in rows:
            r = dict(row)
            if r.get("created_at"):
                r["created_at"] = r["created_at"].isoformat()
            results.append(r)
        return results
    except psycopg2.Error as e:
        print(f"[DB] get_all_rfp_outputs error: {e}")
        return []
