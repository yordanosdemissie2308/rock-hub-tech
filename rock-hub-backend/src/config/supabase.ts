import {createClient} from '@supabase/supabase-js'
import {env} from './env.js'
// Server-only privileged client; every privileged API path must authorize first.
export const supabaseAdmin=createClient(env.SUPABASE_URL,env.SUPABASE_SECRET_KEY,{auth:{autoRefreshToken:false,persistSession:false}})
export const supabasePublic=createClient(env.SUPABASE_URL,env.SUPABASE_PUBLISHABLE_KEY,{auth:{autoRefreshToken:false,persistSession:false}})
