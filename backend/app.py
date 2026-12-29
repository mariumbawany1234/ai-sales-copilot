import os

from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from postgrest.exceptions import APIError

from routes.ai import router as ai_router
from routes.crm import router as crm_router

load_dotenv()

app = FastAPI(title="AI Sales Copilot API", version="0.1.0")
origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip().rstrip("/") for o in origins],
    allow_methods=["*"],
    allow_headers=["Authorization", "Content-Type"],
)
app.include_router(ai_router)
app.include_router(crm_router)


@app.exception_handler(APIError)
def database_error(_: Request, exc: APIError) -> JSONResponse:
    print(f"Database error {exc.code}: {exc.message}")
    return JSONResponse({"detail": "The database rejected the request."}, status_code=400)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
