from datetime import datetime, timedelta, timezone

from fastapi import HTTPException
from pydantic import BaseModel

from services.llm import T, run_structured
from utils.auth import UserContext
from utils.config import get_settings


def generate(user: UserContext, kind: str, task: str, request: BaseModel, schema: type[T]) -> T:
    """Check the daily quota, call the model, then save the result to history."""
    since = (datetime.now(timezone.utc) - timedelta(days=1)).isoformat()
    used = (
        user.db.table("ai_draft_history")
        .select("id", count="exact")
        .gte("created_at", since)
        .limit(1)
        .execute()
        .count
    )
    if (used or 0) >= get_settings().daily_ai_limit:
        raise HTTPException(429, "Daily AI limit reached. Try again tomorrow.")

    data = request.model_dump()
    result = run_structured(task, data, schema)
    user.db.table("ai_draft_history").insert(
        {"user_id": user.user_id, "kind": kind, "input": data, "output": result.model_dump()}
    ).execute()
    return result
