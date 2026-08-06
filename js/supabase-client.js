const { createClient } = supabase;
const _supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Make it available globally so the login code can use it
window._supabase = _supabase;