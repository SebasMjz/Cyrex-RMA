import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://grltieeuusbususyeoqm.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_yPFVZFK6t7VNmzSDfsP5XA_5nk6CU4I';

export const supabase = createClient(supabaseUrl, supabaseKey);
