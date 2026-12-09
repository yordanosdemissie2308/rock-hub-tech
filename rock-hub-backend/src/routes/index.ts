import type {FastifyInstance} from 'fastify'
import {registerReadRoutes} from './read.js'
import {registerWriteRoutes} from './write.js'
import {registerManagementRoutes} from './management.js'
export async function registerContentRoutes(app:FastifyInstance){await registerReadRoutes(app);await registerWriteRoutes(app);await registerManagementRoutes(app)}