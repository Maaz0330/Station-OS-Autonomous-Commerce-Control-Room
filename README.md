# STATION-OS

A retro sci-fi game-style control room web app where **22 AI agents** across **10 interconnected space station rooms** operate small online businesses — with **SQLite persistence**, **FastAPI + WebSockets**, mockable **Hermes Agent (Nous Research)** / LLM / image / commerce adapters, scheduled **AEGIS Commander** oversight, and mandatory **owner approval gates**.

> **Zero paid services required out of the box.** All model, image, Printify, Etsy, and PixelLab calls run behind mockable interfaces and display a **`SIMULATION`** badge.

## Stack
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, PixiJS (`v8`), Lucide icons
- **Backend:** Python, FastAPI, WebSockets, SQLite (`backend/station_os.db`)
- **Adapters:** `backend/app/adapters.py` (Hermes Agent, LLM, Image, Etsy Official API v3, Printify, PixelLab)

## Quick Start

### 1. Backend (FastAPI + SQLite + WebSocket)
```powershell
backend\.venv\Scripts\uvicorn.exe app.main:app --app-dir backend --host 127.0.0.1 --port 8000
```
- API health: `http://127.0.0.1:8000/api/health`
- Interactive Swagger docs: `http://127.0.0.1:8000/docs`
- WebSocket stream: `ws://localhost:8000/ws`

### 2. Frontend (Vite + React + PixiJS)
```powershell
npm.cmd run dev
```
Open `http://localhost:5173` (recommended desktop viewport: `1920x1080`).

## Environment Configuration
Copy `.env.example` to `.env` to customize model names, API keys, AEGIS sweep interval, or daily cost cap. Real external calls stay disabled unless you explicitly plug in keys and flip provider flags.

## Phases Delivered
1. **Phase 1:** Full retro terminal layout, PixiJS station map (starfield, corridors, animated conveyors, 22 walking agent sprites, speech bubbles, orange alert flashing, pan/zoom/minimap), Agent Profile with animated green wireframe robot, Factory 1, Factory 2, Research Lab, and all 7 bottom tabs.
2. **Phase 2:** SQLite schema (all 12 core tables: `agents`, `rooms`, `workflows`, `tasks`, `missions`, `messages`, `events`, `products`, `orders`, `revenue`, `approvals`, `api_costs`), FastAPI REST + WebSocket live broadcasts, scheduled AEGIS Commander loop, and persistent owner approval gates.
3. **Phase 3:** Factory 1 (Etsy Production Terminal) persistent 6-stage pipeline with direct Research Lab handoffs, mock Printify POD sync, Etsy draft listings, automatic AI-use & print-partner disclosures, and QC approval gating.
4. **Phase 4:** Factory 2 Thumbnail Studio (persisted intake, prompt build, 4-image render grid, delivery gate) and Game Assets (persisted spec sheet, mock PixelLab call, preview grid, pack release gate).
5. **Phase 5:** Factory 2 Affiliate, Software, and Music modules with persisted campaign/tool/album briefs, disclosure & rights checks, step-by-step pipelines, and owner release approval gates.

## Built-In Safety & Compliance Rules
- Publishing a listing, delivering an order, or spending past the daily cap **always requires owner approval**, even in `AUTOPILOT` mode.
- Etsy integrations use **official API or manual entry only** (no scraping), and automatically disclose AI use and the print partner on every draft listing.
- Fiverr deliveries are uploaded manually and confirmed revenue is entered by the owner in **Feedback**.
- Every agent action and simulated cost is logged to `events` and `api_costs`.
