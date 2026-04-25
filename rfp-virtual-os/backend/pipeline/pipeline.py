from db.queries import get_all_sources, insert_rfp_output
from agent.client import trigger_agent


def run_pipeline() -> dict:
    """
    Orchestrates the full RFP processing pipeline:

        1. Fetch all source URLs from the database.
        2. Send the URL list to the agent (mocked).
        3. Persist each agent result back to `rfp_outputs`.

    Returns:
        dict with keys:
            "status"        – "success" or "error"
            "sources_count" – how many URLs were fetched
            "processed"     – list of inserted row ids (None entries mean DB insert failed)
            "message"       – human-readable summary
    """

    # ── Step 1: Load sources ─────────────────────────────────────────────────
    sources = get_all_sources()
    if not sources:
        return {
            "status":        "success",
            "sources_count": 0,
            "processed":     [],
            "message":       "No source URLs found in the database. Nothing to process.",
        }

    urls = [s["url"] for s in sources]
    print(f"[Pipeline] Loaded {len(urls)} source URL(s).")

    # ── Step 2: Send to agent ────────────────────────────────────────────────
    try:
        agent_results = trigger_agent(urls)
    except Exception as e:
        print(f"[Pipeline] Agent call failed: {e}")
        return {
            "status":        "error",
            "sources_count": len(urls),
            "processed":     [],
            "message":       f"Agent call failed: {str(e)}",
        }

    print(f"[Pipeline] Agent returned {len(agent_results)} result(s).")

    # ── Step 3: Persist results ──────────────────────────────────────────────
    inserted_ids = []
    for result in agent_results:
        row_id = insert_rfp_output(
            rfp_id=result["rfp_id"],
            source_url=result["source_url"],
            output_json=result,           # store the full payload as JSONB
        )
        inserted_ids.append(row_id)
        if row_id:
            print(f"[Pipeline] Saved rfp_id={result['rfp_id']} as row id={row_id}.")
        else:
            print(f"[Pipeline] WARNING: Failed to save rfp_id={result['rfp_id']}.")

    return {
        "status":        "success",
        "sources_count": len(urls),
        "processed":     inserted_ids,
        "message":       f"Pipeline complete. {len(inserted_ids)} result(s) stored.",
    }
