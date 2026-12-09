// Joseph Science Hub: Shared Supabase Configuration

const SUPABASE_URL = "https://wirefeacpzgckowtxjdj.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_9KAr-tqOejwCkl9NhBaX4A_kska5gNu";

window.jsHubSupabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);