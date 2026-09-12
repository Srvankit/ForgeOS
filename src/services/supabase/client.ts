import { createClient, SupabaseClient } from '@supabase/supabase-js';

export interface SupabaseProfile {
  id: string;
  email: string;
  display_name: string;
  status: string;
  created_at: string;
  updated_at: string;
  default_workspace_id?: string;
  workspace_role?: string;
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl !== 'https://your-project-ref.supabase.co' &&
    !supabaseUrl.includes('placeholder')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/**
 * Fetch user profile from Supabase 'profiles' view or 'users' table
 */
export async function fetchSupabaseProfile(userId: string): Promise<SupabaseProfile | null> {
  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.warn('Could not fetch Supabase profile from view, falling back to users table:', error.message);
    const { data: userData } = await supabase
      .from('users')
      .select('id, email, display_name, status, created_at, updated_at')
      .eq('id', userId)
      .maybeSingle();

    return userData as SupabaseProfile | null;
  }

  return data as SupabaseProfile | null;
}
