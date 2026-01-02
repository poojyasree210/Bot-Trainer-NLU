from supabase import create_client
import os

SUPABASE_URL = os.environ.get("SUPABASE_URL")
SUPABASE_SERVICE_ROLE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
    raise Exception("Supabase URL or Service Role Key not set")

sb = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

resp = sb.table("profiles").select("*").execute()
print(resp.data)
