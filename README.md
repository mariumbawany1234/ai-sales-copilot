# AI Sales Copilot

A full-stack AI app that drafts sales emails, turns meeting notes into actions, and keeps a lightweight CRM up to date.

**Live demo:** add your Vercel link here (click "Try demo as guest")

## Features
- Cold and follow-up emails, tone rewrites, grammar fixes and subject lines
- Meeting summaries, decisions, action items and follow-up emails
- AI-proposed CRM updates that you review before saving
- Contacts, companies, deals, activities and a pipeline dashboard
- AI follow-up suggestions, draft history and guest demo

## Stack
Next.js 16, TypeScript, Tailwind CSS, FastAPI, Pydantic, LangChain, Groq (`openai/gpt-oss-120b`), Supabase (Postgres and Auth)

## Design decisions
- Row level security keeps each user's data separate; the API queries as the signed-in user
- Strict JSON schemas for AI output
- A daily per-user AI limit
- AI changes to the CRM need human approval

## Run locally
1. Run `supabase/schema.sql` in the Supabase SQL Editor and enable anonymous sign-ins.
2. Copy `backend/.env.example` to `backend/.env`, and `frontend/.env.local.example` to `frontend/.env.local`. Fill in the values.
3. Backend: `cd backend`, `pip install -r requirements.txt`, `uvicorn app:app --reload`
4. Frontend: `cd frontend`, `npm install`, `npm run dev`