import {randomUUID} from 'node:crypto'
import {table} from '../repositories/database.js'
import type {inquiryInput} from '../lib/schemas.js'
export const inquiryServices=['Custom Software Development','Web Application Development','Mobile Application Development','Enterprise Software Solutions','AI & Intelligent Automation','UI/UX Design','Cloud Solutions & Infrastructure','Database & API Development','IT Consulting & Digital Transformation','Software Maintenance & Support','Partnership Inquiry','Other / Not sure yet','General Inquiry','Business Partnership','Investment','Technology Collaboration','Media and Press','Other']
export async function createInquiry(data:typeof inquiryInput._output){return table('inquiries').insert({id:randomUUID(),...data,status:'new'}).select('id').single()}
