import Fastify from 'fastify'
import cors from '@fastify/cors'
import cookie from '@fastify/cookie'
import helmet from '@fastify/helmet'
import multipart from '@fastify/multipart'
import rateLimit from '@fastify/rate-limit'
import {env,corsOrigins} from './config/env.js'
import {registerErrorHandler} from './lib/errors.js'
import {registerAuthRoutes,resolveAdmin} from './routes/auth.js'
import {registerContentRoutes} from './routes/index.js'

declare module 'fastify' { interface FastifyRequest { admin?: {id:string;email:string;authUserId:string} } }
export async function buildApp(){
 const app=Fastify({logger:true,trustProxy:false})
 await app.register(helmet)
 await app.register(cors,{credentials:true,methods:['GET','HEAD','POST','PUT','PATCH','DELETE','OPTIONS'],allowedHeaders:['Content-Type','Idempotency-Key'],origin:(origin,cb)=>!origin||corsOrigins.includes(origin)?cb(null,true):cb(null,false)})
 await app.register(cookie)
 await app.register(rateLimit,{max:100,timeWindow:'1 minute'})
 await app.register(multipart,{limits:{fileSize:5*1024*1024,files:1,fields:8,parts:10}})
 app.addHook('preHandler',async(req,reply)=>{const admin=await resolveAdmin(req.cookies.rh_access_token);if(admin)req.admin=admin;else delete req.admin;if(['POST','PUT','PATCH','DELETE'].includes(req.method)&&req.headers.origin&&!corsOrigins.includes(req.headers.origin))return reply.code(403).send({success:false,error:{code:'ORIGIN_FORBIDDEN',message:'Origin not allowed'}})})
 registerErrorHandler(app)
 app.get('/health',async()=>({status:'ok',service:'rock-hub-backend'}))
 await registerAuthRoutes(app);await registerContentRoutes(app)
 app.setNotFoundHandler((_req,reply)=>reply.code(404).send({success:false,error:{code:'NOT_FOUND',message:'Route not found'}}))
 return app
}
