import {supabaseAdmin} from '../config/supabase.js'
const [email,preservedId]=process.argv.slice(2)
if(!email){console.error('Usage: npm run admin:invite -- email@example.com [preserved-admin-id]');process.exit(2)}
const {data,error}=await supabaseAdmin.auth.admin.inviteUserByEmail(email)
if(error||!data.user){console.error('Administrator invitation failed');process.exit(1)}
const id=preservedId??crypto.randomUUID()
const r=await supabaseAdmin.from('admins').upsert({id,email:email.toLowerCase(),auth_user_id:data.user.id,active:true},{onConflict:'id'})
if(r.error){console.error('Invitation exists, but admin linking failed. Verify migration first.');process.exit(1)}
console.log('Administrator invited and linked.')