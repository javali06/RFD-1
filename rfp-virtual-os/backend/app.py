from flask import Flask, jsonify, request
from flask_cors import CORS

from config import FLASK_HOST, FLASK_PORT, FLASK_DEBUG
from db.connection import init_db
from db.queries import get_all_rfp_outputs, insert_source
from pipeline.pipeline import run_pipeline

# ─── App Setup ────────────────────────────────────────────────────────────────
app = Flask(__name__)
CORS(app)  # allow cross-origin requests from the React frontend


# ─── Startup: initialise tables ───────────────────────────────────────────────
with app.app_context():
    init_db()


# ─── Routes ───────────────────────────────────────────────────────────────────

@app.route("/health", methods=["GET"])
def health():
    """Simple liveness probe."""
    return jsonify({"status": "ok"}), 200


@app.route("/run-pipeline", methods=["POST"])
def api_run_pipeline():
    """
    Triggers the full RFP processing pipeline.

    Optional JSON body:
        { "urls": ["https://...", ...] }   – if supplied, seeds the sources table
                                             before running the pipeline.

    Returns 200 with the pipeline result dict, or 500 on unexpected error.
    """
    # Optionally seed new source URLs from the request body
    body = request.get_json(silent=True) or {}
    new_urls = body.get("urls", [])
    for url in new_urls:
        insert_source(url)

    try:
        result = run_pipeline()
        status_code = 200 if result["status"] == "success" else 500
        return jsonify(result), status_code
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500


@app.route("/rfps", methods=["GET"])
def api_get_rfps():
    """
    Returns all stored RFP output records as a JSON array.
    Results are ordered newest-first (handled by the query layer).
    """
    rfps = get_all_rfp_outputs()
    return jsonify(rfps), 200


# ─── Entry Point ──────────────────────────────────────────────────────────────
if __name__ == "__main__":
    app.run(host=FLASK_HOST, port=FLASK_PORT, debug=FLASK_DEBUG)
