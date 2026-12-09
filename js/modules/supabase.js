// Supabase public client configuration for Devutills.
// The publishable key is designed for browser use.
// Never place a Supabase secret/service_role key in this file.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export const SUPABASE_URL = "https://tmbzzcbrcvsdvazuuuqe.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_L2Q5rBOXVH9Mmcm_Sc-RvA_Jn2Ncfm5";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    }
  }
);
