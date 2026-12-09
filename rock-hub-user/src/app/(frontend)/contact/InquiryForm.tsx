'use client'

import { useActionState } from 'react'
import { submitInquiry, type InquiryState } from '@/app/(frontend)/actions'

const initial: InquiryState = { success: false, message: '' }
const categories = ['General Inquiry','Business Partnership','Investment','Technology Collaboration','Media and Press','Other']
function FieldError({name,errors}:{name:string;errors?:Record<string,string>}){return errors?.[name]?<span className="mt-1 block text-xs text-red-700" id={`${name}-error`}>{errors[name]}</span>:null}
export function InquiryForm(){const [state,action,pending]=useActionState(submitInquiry,initial);return <form action={action} className="grid gap-5 sm:grid-cols-2" aria-describedby={state.message?'form-status':undefined}>
  <label className="form-label">Full name<input name="name" autoComplete="name" required minLength={2} maxLength={100} aria-describedby={state.errors?.name?'name-error':undefined}/><FieldError name="name" errors={state.errors}/></label>
  <label className="form-label">Email address<input name="email" type="email" autoComplete="email" required maxLength={254} aria-describedby={state.errors?.email?'email-error':undefined}/><FieldError name="email" errors={state.errors}/></label>
  <label className="form-label">Phone number <span className="text-black/40">(optional)</span><input name="phone" type="tel" autoComplete="tel" maxLength={30} aria-describedby={state.errors?.phone?'phone-error':undefined}/><FieldError name="phone" errors={state.errors}/></label>
  <label className="form-label">Organization<input name="organization" autoComplete="organization" required minLength={2} maxLength={150} aria-describedby={state.errors?.organization?'organization-error':undefined}/><FieldError name="organization" errors={state.errors}/></label>
  <label className="form-label sm:col-span-2">Inquiry type<select name="service" required defaultValue=""><option value="" disabled>Select an inquiry type</option>{categories.map(c=><option key={c}>{c}</option>)}</select><FieldError name="service" errors={state.errors}/></label>
  <label className="form-label sm:col-span-2">Subject<input name="subject" required minLength={3} maxLength={160}/><FieldError name="subject" errors={state.errors}/></label>
  <label className="form-label sm:col-span-2">Message<textarea name="message" required minLength={30} maxLength={5000} rows={6}/><FieldError name="message" errors={state.errors}/></label>
  <label className="flex items-start gap-3 text-xs leading-5 text-black/60 sm:col-span-2"><input type="checkbox" name="consent" required className="mt-0.5 accent-[#996515]"/><span>I agree to be contacted about this inquiry. <FieldError name="consent" errors={state.errors}/></span></label>
  <div className="sm:col-span-2"><button className="button-dark" type="submit" disabled={pending}>{pending?'Submitting…':'Submit inquiry →'}</button><p id="form-status" role="status" aria-live="polite" className={`mt-4 text-sm ${state.success?'text-emerald-800':'text-red-700'}`}>{state.message}</p><p className="mt-2 text-xs leading-5 text-black/40">Your inquiry is saved to Rock Hub Technology’s private inquiry records. A success message appears only after storage confirms receipt.</p></div>
</form>}
