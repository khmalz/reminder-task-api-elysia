import { node } from '@elysiajs/node'
import { Elysia, t } from 'elysia'

// const tasks = new Elysia({ prefix: '/task' })

new Elysia({ adapter: node() })
    .get('/', 'hello world')
    .listen(3000, ({ hostname, port }) => {
        console.log(`🦊 Elysia is running at ${hostname}:${port}`)
    })
