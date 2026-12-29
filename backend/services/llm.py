import json
from datetime import date
from typing import TypeVar

import groq
from fastapi import HTTPException
from langchain_core.messages import HumanMessage, SystemMessage
from langchain_groq import ChatGroq
from pydantic import BaseModel

from prompts.templates import BASE
from utils.config import get_settings

T = TypeVar("T", bound=BaseModel)


def run_structured(task: str, data: dict, schema: type[T]) -> T:
    settings = get_settings()
    llm = ChatGroq(
        model=settings.groq_model,
        api_key=settings.groq_api_key,
        temperature=0.3,
        max_tokens=2500,
        reasoning_effort="low",
        timeout=45,
        max_retries=1,
    )
    system = f"{BASE.format(today=date.today().isoformat())}\n\n{task}"
    # Escape "<" so user text cannot close the input tag.
    payload = json.dumps(data).replace("<", "\\u003c")
    try:
        return llm.with_structured_output(schema, method="json_schema", strict=True).invoke(
            [SystemMessage(system), HumanMessage(f"<input>{payload}</input>")]
        )
    except groq.RateLimitError as exc:
        raise HTTPException(429, "The free AI limit was reached. Try again shortly.") from exc
    except Exception as exc:
        raise HTTPException(502, "The AI service failed. Please try again.") from exc
