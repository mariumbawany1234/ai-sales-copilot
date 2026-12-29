from fastapi import APIRouter, Depends

from models.ai import (
    ActionItems,
    Email,
    GenerateEmailRequest,
    MeetingRequest,
    MeetingSummary,
    RewriteEmailRequest,
)
from prompts import templates
from services.ai import generate
from utils.auth import UserContext, get_user

router = APIRouter(tags=["AI"])


@router.post("/generate-email", response_model=Email)
def generate_email(body: GenerateEmailRequest, user: UserContext = Depends(get_user)):
    task = templates.GENERATE.format(tone=body.tone, mode=body.mode.replace("_", "-"))
    return generate(user, "email", task, body, Email)


@router.post("/rewrite-email", response_model=Email)
def rewrite_email(body: RewriteEmailRequest, user: UserContext = Depends(get_user)):
    task = templates.REWRITE[body.action].format(tone=body.tone)
    return generate(user, "rewrite", task, body, Email)


@router.post("/summarize-meeting", response_model=MeetingSummary)
def summarize_meeting(body: MeetingRequest, user: UserContext = Depends(get_user)):
    return generate(user, "meeting", templates.SUMMARIZE, body, MeetingSummary)


@router.post("/extract-action-items", response_model=ActionItems)
def extract_action_items(body: MeetingRequest, user: UserContext = Depends(get_user)):
    return generate(user, "action_items", templates.ACTIONS, body, ActionItems)
