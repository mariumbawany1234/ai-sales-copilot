from dataclasses import dataclass

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from supabase import Client, create_client

from utils.config import get_settings

bearer = HTTPBearer(auto_error=False)


@dataclass
class UserContext:
    user_id: str
    db: Client  # acts as this user, so row level security applies


def get_user(creds: HTTPAuthorizationCredentials | None = Depends(bearer)) -> UserContext:
    if creds is None:
        raise HTTPException(401, "Sign in to continue.")
    settings = get_settings()
    db = create_client(settings.supabase_url, settings.supabase_anon_key)
    try:
        response = db.auth.get_user(creds.credentials)
    except Exception as exc:
        raise HTTPException(401, "Your session is invalid or expired.") from exc
    if response is None or response.user is None:
        raise HTTPException(401, "Your session is invalid or expired.")
    db.postgrest.auth(creds.credentials)
    return UserContext(user_id=response.user.id, db=db)
