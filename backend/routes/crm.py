from datetime import date
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query

from models.crm import Activity, Company, Contact, Deal, FollowUp, FollowUpContext, FollowUpRequest
from services.ai import generate
from utils.auth import UserContext, get_user

router = APIRouter(tags=["CRM"])

FOLLOW_UP = "Suggest the single best next action for this deal, a follow-up date from today, and why."


def list_rows(user: UserContext, table: str, limit: int, offset: int) -> list[dict]:
    query = user.db.table(table).select("*").order("created_at", desc=True)
    return query.range(offset, offset + limit - 1).execute().data


def add_crud(name: str, plural: str, table: str, model: type) -> None:
    """Register create, list, update and delete routes for one table."""

    def create(body: model, user: UserContext = Depends(get_user)):
        return user.db.table(table).insert(body.model_dump(mode="json")).execute().data[0]

    def read(
        limit: int = Query(50, ge=1, le=200),
        offset: int = Query(0, ge=0),
        user: UserContext = Depends(get_user),
    ):
        return list_rows(user, table, limit, offset)

    def update(row_id: UUID, body: model, user: UserContext = Depends(get_user)):
        data = body.model_dump(mode="json")
        rows = user.db.table(table).update(data).eq("id", str(row_id)).execute().data
        if not rows:
            raise HTTPException(404, "Record not found.")
        return rows[0]

    def delete(row_id: UUID, user: UserContext = Depends(get_user)):
        if not user.db.table(table).delete().eq("id", str(row_id)).execute().data:
            raise HTTPException(404, "Record not found.")

    router.post(f"/crm/{name}", status_code=201, name=f"create_{name}")(create)
    router.get(f"/crm/{plural}", name=f"list_{plural}")(read)
    router.put(f"/crm/{name}/{{row_id}}", name=f"update_{name}")(update)
    router.delete(f"/crm/{name}/{{row_id}}", status_code=204, name=f"delete_{name}")(delete)


add_crud("company", "companies", "companies", Company)
add_crud("contact", "contacts", "contacts", Contact)
add_crud("deal", "deals", "deals", Deal)
add_crud("activity", "activities", "activities", Activity)


@router.get("/crm/dashboard")
def dashboard(user: UserContext = Depends(get_user)):
    def count(table: str) -> int:
        return user.db.table(table).select("id", count="exact").limit(1).execute().count or 0

    deals = user.db.table("deals").select("*").limit(1000).execute().data
    pipeline = {s: {"count": 0, "value": 0.0} for s in ("lead", "qualified", "proposal", "negotiation", "won", "lost")}
    for deal in deals:
        pipeline[deal["stage"]]["count"] += 1
        pipeline[deal["stage"]]["value"] += float(deal["value"])
    open_deals = [d for d in deals if d["stage"] not in ("won", "lost")]
    today = date.today().isoformat()
    due = [d for d in open_deals if d["follow_up_date"]]
    return {
        "contacts": count("contacts"),
        "companies": count("companies"),
        "open_deals": len(open_deals),
        "open_value": sum(float(d["value"]) for d in open_deals),
        "won_value": pipeline["won"]["value"],
        "overdue": sum(d["follow_up_date"] < today for d in due),
        "follow_ups": sorted(due, key=lambda d: d["follow_up_date"])[:5],
        "pipeline": pipeline,
        "recent_activities": list_rows(user, "activities", 5, 0),
    }


@router.post("/crm/suggest-follow-up", response_model=FollowUp)
def suggest_follow_up(body: FollowUpRequest, user: UserContext = Depends(get_user)):
    deal_id = str(body.deal_id)
    deals = user.db.table("deals").select("*").eq("id", deal_id).execute().data
    if not deals:
        raise HTTPException(404, "Deal not found.")
    activities = (
        user.db.table("activities")
        .select("type,summary,created_at")
        .eq("deal_id", deal_id)
        .order("created_at", desc=True)
        .limit(5)
        .execute()
        .data
    )
    context = FollowUpContext(deal=deals[0], recent_activities=activities)
    return generate(user, "follow_up", FOLLOW_UP, context, FollowUp)


@router.get("/history")
def history(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    user: UserContext = Depends(get_user),
):
    return list_rows(user, "ai_draft_history", limit, offset)
