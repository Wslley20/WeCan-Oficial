const SUPABASE_URL = "https://jvmjirhctnxikkecmfkw.supabase.co";
const SUPABASE_KEY = "sb_publishable_ojiEaXvQJ0mK5uTR-XlxMw_hHv3VOK6";

window.wecanSupabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
