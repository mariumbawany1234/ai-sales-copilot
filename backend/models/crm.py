from datetime import date
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from models.ai import Output

Stage = Literal["lead", "qualified", "proposal", "negotiation", "won", "lost"]


class Record(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)


class Company(Record):
    name: str = Field(min_length=1, max_length=150)
    website: str | None = Field(default=None, max_length=200)
    industry: str | None = Field(default=None, max_length=100)


class Contact(Record):
    name: str = Field(min_length=1, max_length=100)
    company_id: UUID | None = None
    email: str | None = Field(default=None, max_length=200, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    role: str | None = Field(default=None, max_length=100)
    phone: str | None = Field(default=None, max_length=40)
    notes: str | None = Field(default=None, max_length=2000)


class Deal(Record):
    title: str = Field(min_length=1, max_length=150)
    company_id: UUID | None = None
    contact_id: UUID | None = None
    value: float = Field(default=0, ge=0, le=9_999_999_999)
    stage: Stage = "lead"
    next_step: str | None = Field(default=None, max_length=500)
    follow_up_date: date | None = None


class Activity(Record):
    contact_id: UUID | None = None
    deal_id: UUID | None = None
    type: Literal["email", "call", "meeting", "note"]
    summary: str = Field(min_length=1, max_length=2000)


class FollowUpRequest(BaseModel):
    deal_id: UUID


class FollowUpContext(BaseModel):
    deal: dict
    recent_activities: list[dict]


class FollowUp(Output):
    next_action: str
    follow_up_date: str
    reason: str
