import type {FastifyInstance} from 'fastify'
import {registerReadRoutes} from './read.js'
import {registerWriteRoutes} from './write.js'
import {registerManagementRoutes} from './management.js'
import {registerDashboardRoutes} from './dashboard.js'
import {registerSiteContentRoutes} from './site-content.js'
export async function registerContentRoutes(app:FastifyInstance){await registerDashboardRoutes(app);await registerSiteContentRoutes(app);await registerReadRoutes(app);await registerWriteRoutes(app);await registerManagementRoutes(app)}