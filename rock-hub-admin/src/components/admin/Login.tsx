import {useEffect,useState,type FormEvent} from 'react'
import {payloadApi} from '../../lib/payload-api'
import type {AdminUser} from '../../lib/payload-api'
import {BrandLogo} from './BrandLogo'
type AuthMode='login'|'forgot'|'reset'
const RESET_CONFIRMATION='If an eligible administrator account exists, password reset instructions will be sent to your email.'
export function Login({onLogin}:{onLogin:(user:AdminUser)=>void}){
 const [mode,setMode]=useState<AuthMode>('login')
 const [email,setEmail]=useState('')
 const [password,setPassword]=useState('')
 const [confirmPassword,setConfirmPassword]=useState('')
 const [recoveryToken,setRecoveryToken]=useState('')
 const [showPassword,setShowPassword]=useState(false)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const [notice,setNotice]=useState('')
 useEffect(()=>{
  const params=new URLSearchParams(window.location.hash.slice(1))
  const type=params.get('type')
  const token=params.get('token')||params.get('access_token')||''
  const hasRecoveryError=params.has('error')||params.has('error_code')||params.has('error_description')
  if((type==='recovery'||params.has('token'))&&token){setRecoveryToken(token);setMode('reset')}
  else if(hasRecoveryError){setMode('forgot');setError('This recovery link is invalid or expired. Request a new password reset link.')}
  if(token||hasRecoveryError)window.history.replaceState({},'',window.location.pathname+window.location.search)
 },[])
 function changeMode(next:AuthMode){setMode(next);setError('');setNotice('');setShowPassword(false)}
 async function signIn(event:FormEvent){event.preventDefault();if(busy)return;setBusy(true);setError('');setNotice('')
  try{const user=await payloadApi.login(email.trim(),password);if(user.collection!=='admins')throw new Error('This account is not authorized for Rock Hub administration.');setPassword('');onLogin(user)}
  catch(reason){setError(reason instanceof Error?reason.message:'Unable to sign in. Check your administrator credentials.')}
  finally{setBusy(false)}
 }
 async function requestReset(event:FormEvent){event.preventDefault();if(busy)return;setBusy(true);setError('');setNotice('')
  try{await payloadApi.requestPasswordReset(email.trim());setNotice(RESET_CONFIRMATION)}
  catch(reason){setError(reason instanceof Error?reason.message:'Password reset is temporarily unavailable. Try again later.')}
  finally{setBusy(false)}
 }
 async function updatePassword(event:FormEvent){event.preventDefault();if(busy)return;setError('');setNotice('')
  if(password.length<8){setError('Use at least 8 characters for your new password.');return}
  if(password!==confirmPassword){setError('The passwords do not match.');return}
  if(!recoveryToken){setError('This recovery link is missing or expired. Request a new password reset link.');return}
  setBusy(true)
  try{await payloadApi.completePasswordReset(recoveryToken,password);setRecoveryToken('');setPassword('');setConfirmPassword('');window.history.replaceState({},'',window.location.pathname);setMode('login');setNotice('Password updated. Sign in with your new password.')}
  catch(reason){setError(reason instanceof Error?reason.message:'Password could not be updated. The recovery link may have expired.')}
  finally{setBusy(false)}
 }
 const passwordInput=(id:string,value:string,onChange:(value:string)=>void,autocomplete:string,minimum?:number)=><div className="password-field"><input id={id} autoComplete={autocomplete} type={showPassword?'text':'password'} minLength={minimum} required value={value} onChange={event=>onChange(event.target.value)} /><button type="button" className="password-toggle" aria-label={showPassword?'Hide password':'Show password'} aria-pressed={showPassword} onClick={()=>setShowPassword(show=>!show)}>{showPassword?'Hide':'Show'}</button></div>
 return <main className="auth-shell"><div className="auth-aside"><div className="brand"><BrandLogo className="auth-aside-logo"/></div><div><p className="eyebrow gold">CONTENT ADMINISTRATION</p><h1>{mode==='login'?'Manage your published stories and conversations.':mode==='forgot'?'Recover your administrator account.':'Choose a new administrator password.'}</h1><p>Secure access for active Rock Hub administrators.</p></div><small>Protected with Supabase Auth and HttpOnly sessions.</small></div>
  <section className="auth-main"><BrandLogo className="auth-main-logo"/><form className="panel auth-panel" onSubmit={event=>{event.preventDefault();if(mode==='login')void signIn(event);else if(mode==='forgot')void requestReset(event);else void updatePassword(event)}}>
   <p className="eyebrow">{mode==='login'?'WELCOME BACK':mode==='forgot'?'ACCOUNT RECOVERY':'SECURE PASSWORD RESET'}</p>
   <h2>{mode==='login'?'Sign in to Rock Hub':mode==='forgot'?'Forgot your password?':'Set a new password'}</h2>
   <p className="muted">{mode==='login'?'Use your administrator account to continue.':mode==='forgot'?'Enter the email registered to your admin account. If eligible, we will send reset instructions.':'Enter and confirm your new password below.'}</p>
   {mode!=='reset'&&<label>Email address<input autoComplete="username" type="email" inputMode="email" maxLength={320} required value={email} onChange={event=>setEmail(event.target.value)} /></label>}
   {mode==='login'&&<label>Password{passwordInput('admin-password',password,setPassword,'current-password')}</label>}
   {mode==='reset'&&<><label>New password{passwordInput('new-password',password,setPassword,'new-password',8)}</label><label>Confirm new password{passwordInput('confirm-password',confirmPassword,setConfirmPassword,'new-password',8)}</label><label className="show-password-option"><input type="checkbox" checked={showPassword} onChange={event=>setShowPassword(event.target.checked)} />Show passwords</label></>}
   {mode==='login'&&<button type="button" className="auth-link" onClick={()=>changeMode('forgot')}>Forgot Password?</button>}
   {notice&&<p className="auth-notice" role="status">{notice}</p>}{error&&<div className="alert error" role="alert">{error}</div>}
   <button className="button primary full" disabled={busy}>{busy?(mode==='login'?'Signing in.':mode==='forgot'?'Sending instructions.':'Updating password.'):mode==='login'?'Sign in':mode==='forgot'?'Send reset instructions':'Update password'}</button>
   {mode!=='login'&&<button type="button" className="auth-link back-link" disabled={busy} onClick={()=>changeMode('login')}>Back to administrator sign in</button>}
   {mode==='login'&&<small className="muted">Your password is sent to the backend over the configured API origin. The dashboard does not save credentials or role selections.</small>}
  </form></section></main>
}
