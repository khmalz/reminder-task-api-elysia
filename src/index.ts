import { node } from '@elysiajs/node'
import { Elysia } from 'elysia'
import { authRoutes } from './auth'

// const tasks = new Elysia({ prefix: '/task' })

new Elysia({ adapter: node() })
    .use(authRoutes)
    .get('/', 'hello world')
    .listen(3000, ({ hostname, port }) => {
        console.log(`🦊 Elysia is running at ${hostname}:${port}`)
    })
