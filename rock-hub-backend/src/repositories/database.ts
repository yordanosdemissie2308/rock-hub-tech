import {supabaseAdmin} from '../config/supabase.js'
// Single server-side repository boundary; all table access remains behind the service API.
export const table=(name:string)=>supabaseAdmin.from(name)
