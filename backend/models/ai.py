from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

Tone = Literal["professional", "friendly", "casual"]


class Request(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)


class GenerateEmailRequest(Request):
    mode: Literal["cold", "follow_up"] = "cold"
    tone: Tone = "professional"
    recipient_name: str = Field(min_length=1, max_length=100)
    recipient_company: str = Field(default="", max_length=100)
    recipient_role: str = Field(default="", max_length=100)
    sender_name: str = Field(default="", max_length=100)
    context: str = Field(min_length=5, max_length=3000)


class RewriteEmailRequest(Request):
    action: Literal["rewrite", "grammar", "subject"] = "rewrite"
    tone: Tone = "professional"
    text: str = Field(min_length=5, max_length=6000)


class MeetingRequest(Request):
    transcript: str = Field(min_length=20, max_length=15000)


# AI output: every field is required and extras are forbidden (strict JSON schema).
class Output(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Email(Output):
    subject: str
    subject_alternatives: list[str]
    body: str


class ActionItem(Output):
    task: str
    owner: str | None
    due_date: str | None


class ActionItems(Output):
    action_items: list[ActionItem]


class FollowUpEmail(Output):
    subject: str
    body: str


class CrmUpdate(Output):
    stage: Literal["lead", "qualified", "proposal", "negotiation", "won", "lost"] | None
    next_step: str
    follow_up_date: str | None
    notes: str


class MeetingSummary(Output):
    summary: str
    key_decisions: list[str]
    action_items: list[ActionItem]
    follow_up_email: FollowUpEmail
    crm_update: CrmUpdate
