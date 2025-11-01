import { node } from '@elysiajs/node'
import { Elysia } from 'elysia'
import { authRoutes } from './auth'
import { taskRoutes } from './task'

new Elysia({ adapter: node() })
    .use(authRoutes)
    .use(taskRoutes)
    .get('/', 'hello world')
    .listen(3000, ({ hostname, port }) => {
        console.log(`🦊 Elysia is running at ${hostname}:${port}`)
    })
