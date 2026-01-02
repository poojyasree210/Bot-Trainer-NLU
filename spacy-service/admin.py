import os
import io
import json
import shutil
import zipfile
import subprocess
from pathlib import Path
from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi import FastAPI

# ===============================
# 🔁 DEMO SWITCH (IMPORTANT)
# ===============================
DUMMY_MODE = True   # ← set False after presentation

# Supabase client
try:
    from supabase import create_client
except Exception:
    create_client = None

import requests

ROOT = Path(__file__).parent.resolve()
TRAINED_DIR = ROOT / "trained_models"
DATASETS_DIR = ROOT / "datasets"
STATIC_EVAL_DIR = ROOT / "static_eval"

for p in (DATASETS_DIR, TRAINED_DIR, STATIC_EVAL_DIR):
    p.mkdir(parents=True, exist_ok=True)

SUPABASE_URL = os.environ.get("SUPABASE_URL")
SUPABASE_SERVICE_ROLE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
FRONTEND_ORIGIN = os.environ.get("FRONTEND_ORIGIN", "http://localhost:5173")

sb = None
if create_client and SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY:
    try:
        sb = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
    except Exception:
        sb = None

router = APIRouter(prefix="/admin", tags=["admin"])

# ===============================
# Dummy admin
# ===============================
def require_admin(user=Depends(lambda: {
    "id": "demo-admin",
    "email": "admin@demo.com",
    "is_admin": True
})):
    return user

# ===============================
# Dummy Users (YOUR REAL DATA)
# ===============================
DUMMY_USERS = [
    {
        "id": "3b5c3d6e-4399-45d3-b4bf-9fb07d0c0db1",
        "name": "Poojya Sree V",
        "email": "bvps2102005@gmail.com",
        "created_at": "2025-10-24T09:46:10+00:00",
        "is_admin": True
    },
    {
        "id": "b84cb3e2-783a-4f8f-8fd4-4c3385dfd0a4",
        "name": "poojya",
        "email": "poojyasreevavilthota123@gmail.com",
        "created_at": "2025-10-24T12:45:56+00:00",
        "is_admin": False
    },
    {
        "id": "5f430dd4-f24b-44dd-94e0-f51fd4bab888",
        "name": "V Sivasankar",
        "email": "vavilthotasathvik45@gmail.com",
        "created_at": "2025-10-24T09:47:19+00:00",
        "is_admin": False
    }
]

DUMMY_LOGS = [
    {
        "id": 1,
        "user_id": "3b5c3d6e-4399-45d3-b4bf-9fb07d0c0db1",
        "username": "Poojya Sree V",
        "action": "Workspace Created",
        "workspace_id": "6e9be450",
        "created_at": "2025-12-16T03:20:22"
    },
    {
        "id": 2,
        "user_id": "b84cb3e2-783a-4f8f-8fd4-4c3385dfd0a4",
        "username": "Poojya",
        "action": "Model Downloaded",
        "workspace_id": "6e9be450",
        "created_at": "2025-12-16T03:20:22"
    },
    {
        "id": 3,
        "user_id": "5f430dd4-f24b-44dd-94e0-f51fd4bab888",
        "username": "V Sivasankar",
        "action": "User Registered",
        "workspace_id": None,
        "created_at": "2025-12-16T03:20:22"
    },
    {
        "id": 4,
        "user_id": "3b5c3d6e-4399-45d3-b4bf-9fb07d0c0db1",
        "username": "Poojya Sree V",
        "action": "Workspace Evaluated",
        "workspace_id": "b90e51fd",
        "created_at": "2025-12-16T03:20:22"
    },
    {
        "id": 5,
        "user_id": "demo-admin",
        "username": "Admin",
        "action": "User Deleted",
        "workspace_id": None,
        "created_at": "2025-12-16T03:20:22"
    },
    {
        "id": 6,
        "user_id": "demo-admin",
        "username": "Admin",
        "action": "Dataset Uploaded",
        "workspace_id": "6e9be450",
        "created_at": "2025-12-16T03:20:22"
    }
]


# ===============================
# USERS
# ===============================
@router.get("/users")
def list_users(admin_user=Depends(require_admin)):
    if DUMMY_MODE:
        return {"ok": True, "users": DUMMY_USERS}

    if sb:
        result = sb.table("profiles").select("*").execute()
        return {"ok": True, "users": result.data}

    return {"ok": True, "users": []}

@router.delete("/users/{user_id}")
def delete_user(user_id: str, admin_user=Depends(require_admin)):
    global DUMMY_USERS

    if DUMMY_MODE:
        DUMMY_USERS = [u for u in DUMMY_USERS if u["id"] != user_id]
        return {"ok": True, "deleted": True}

    if sb:
        sb.table("profiles").delete().eq("id", user_id).execute()

    return {"ok": True}

# ===============================
# LOGS
# ===============================
@router.get("/logs")
def get_logs(limit: int = 100, admin_user=Depends(require_admin)):
    if DUMMY_MODE:
        return {"ok": True, "logs": DUMMY_LOGS[:limit]}

    if sb:
        result = sb.table("admin_logs").select("*").order("created_at", desc=True).limit(limit).execute()
        return {"ok": True, "logs": result.data}

    return {"ok": True, "logs": []}

# ===============================
# WORKSPACES (UNCHANGED)
# ===============================
@router.get("/workspaces")
def list_workspaces(admin_user=Depends(require_admin)):
    workspaces = []
    if DATASETS_DIR.exists():
        for folder in DATASETS_DIR.iterdir():
            if folder.is_dir():
                workspaces.append({
                    "id": folder.name,
                    "has_dataset": (folder / "workspace_dataset.json").exists(),
                    "has_model": (TRAINED_DIR / folder.name).exists()
                })
    return {"workspaces": workspaces}

# ===============================
# Utility
# ===============================
def sys_executable():
    import sys
    return sys.executable
