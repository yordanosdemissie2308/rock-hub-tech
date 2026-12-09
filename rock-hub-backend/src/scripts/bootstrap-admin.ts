import {randomUUID} from 'node:crypto'
import {supabaseAdmin} from '../config/supabase.js'

const email='RockHub@gmail.com'
const password=process.env.BOOTSTRAP_ADMIN_PASSWORD
if(!password||password.length<8){console.error('BOOTSTRAP_ADMIN_PASSWORD is missing or does not meet the minimum length.');process.exit(1)}

async function findAuthUser(){
 for(let page=1;;page++){
  const {data,error}=await supabaseAdmin.auth.admin.listUsers({page,perPage:1000})
  if(error)throw new Error('Unable to check existing administrator accounts.')
  const user=data.users.find(item=>item.email?.toLowerCase()===email.toLowerCase())
  if(user)return user
  if(data.users.length<1000)return undefined
 }
}

try{
 const {data:existingAdmin,error:adminLookupError}=await supabaseAdmin.from('admins').select('id,auth_user_id').ilike('email',email).maybeSingle()
 if(adminLookupError)throw new Error('Unable to check the admins table. Apply the reviewed schema before bootstrapping.')
 const existingAuthUser=await findAuthUser()
 if(existingAdmin?.auth_user_id&&existingAdmin.auth_user_id!==existingAuthUser?.id)throw new Error('The existing administrator row is linked to a different or missing auth account; resolve the link manually.')
 const authUser=existingAuthUser??(await supabaseAdmin.auth.admin.createUser({email,password,email_confirm:true})).data.user
 if(!authUser)throw new Error('Supabase did not return the administrator account.')
 if(existingAdmin){
  const {error}=await supabaseAdmin.from('admins').update({auth_user_id:authUser.id,active:true,updated_at:new Date().toISOString()}).eq('id',existingAdmin.id)
  if(error)throw new Error('Unable to activate and link the existing administrator row.')
 }else{
  const {error}=await supabaseAdmin.from('admins').insert({id:randomUUID(),auth_user_id:authUser.id,email:email.toLowerCase(),active:true})
  if(error)throw new Error('Unable to create the administrator row.')
 }
 console.log('Administrator bootstrap completed. Existing passwords are never changed by this process.')
}catch(error){console.error(error instanceof Error?error.message:'Administrator bootstrap failed.');process.exitCode=1}
