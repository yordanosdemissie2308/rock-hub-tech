'use server'

export type InquiryState={success:boolean;message:string;errors?:Record<string,string>}
const inquiryTypes=['General Inquiry','Business Partnership','Investment','Technology Collaboration','Media and Press','Other'] as const
const apiBase=(process.env.ROCK_HUB_BACKEND_URL||process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000').replace(/\/$/,'')
export async function submitInquiry(_previous:InquiryState,formData:FormData):Promise<InquiryState>{
 const errors:Record<string,string>={}
 const read=(key:string)=>typeof formData.get(key)==='string'?String(formData.get(key)).trim():''
 if(read('website'))return {success:false,message:'Your inquiry could not be submitted. Please try again.'}
 const name=read('name'),email=read('email'),phone=read('phone'),organization=read('organization'),service=read('service'),subject=read('subject'),message=read('message'),consent=formData.get('consent')==='on'
 if(name.length<2||name.length>100)errors.name='Enter a name between 2 and 100 characters.'
 if(email.length>254||!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email))errors.email='Enter a valid email address.'
 if(phone.length>30||(phone&&!/^[+\\d() .-]+$/.test(phone)))errors.phone='Enter a valid phone number.'
 if(organization.length<2||organization.length>150)errors.organization='Enter an organization between 2 and 150 characters.'
 if(!inquiryTypes.includes(service as typeof inquiryTypes[number]))errors.service='Select an inquiry type.'
 if(subject&&(subject.length<3||subject.length>160))errors.subject='Enter a subject between 3 and 160 characters.'
 if(message.length<30||message.length>5000)errors.message='Enter a message between 30 and 5,000 characters.'
 if(!consent)errors.consent='Consent is required.'
 if(Object.keys(errors).length)return {success:false,message:'Please review the highlighted fields.',errors}
 try{
  const response=await fetch(apiBase+'/api/inquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,email,phone,organization,service,...(subject?{subject}:{}),message,consent}),cache:'no-store'})
  if(!response.ok)return {success:false,message:'We could not save your inquiry. It has not been confirmed as received. Please try again later.'}
  const result=await response.json() as {success?:boolean}
  if(!result.success)return {success:false,message:'We could not save your inquiry. It has not been confirmed as received. Please try again later.'}
  return {success:true,message:'Your inquiry has been saved. Thank you for reaching out to Rock Hub Technology.'}
 }catch{return {success:false,message:'We could not save your inquiry. It has not been confirmed as received. Please try again later.'}}
}
