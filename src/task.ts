import bearer from '@elysiajs/bearer'
import jwt from '@elysiajs/jwt'
import { Elysia, t } from 'elysia'
import { TaskPlain } from '../generated/prismabox/Task'
import { UserPlain } from '../generated/prismabox/User'
import * as taskController from './controllers/task.controller'
import { getAllTaskResponse } from './response/task.response'

const userResponseSchema = t.Omit(UserPlain, ['password'])

const taskWithAuthorSchema = t.Composite([
    TaskPlain,
    t.Object({
        author: userResponseSchema,
    }),
])

const createUpdateTaskSchema = t.Pick(TaskPlain, ['title'])

export const taskRoutes = new Elysia({ prefix: '/tasks' })
    .use(
        jwt({
            name: 'jwt',
            secret: process.env.JWT_SECRET!,
            schema: t.Object({
                userId: t.String(),
                email: t.String(),
            }),
            exp: '7d',
        }),
    )
    .use(bearer())
    .onBeforeHandle(async ({ jwt, bearer, status }) => {
        const payload = await jwt.verify(bearer)

        if (!payload) {
            return status(401, { error: 'Token tidak valid' })
        }
    })
    .resolve(async ({ jwt, bearer, status }) => {
        const payload = await jwt.verify(bearer)

        if (!payload) {
            return status(401, { error: 'Token tidak valid' })
        }

        return {
            currentUserPayload: payload!,
        }
    })
    .get('/', taskController.getAllTasks, {
        response: getAllTaskResponse,
    })
    .post('/', taskController.createTask, {
        body: createUpdateTaskSchema,
        response: {
            201: taskWithAuthorSchema,
            401: t.Object({ error: t.String() }),
        },
    })
    .guard(
        {
            params: t.Object({
                id: t.String(),
            }),
        },
        app =>
            app
                .resolve(taskController.resolveTaskAndUser)
                .onBeforeHandle(taskController.checkTaskOwnership)
                .get('/:id', taskController.getTaskById, {
                    response: {
                        200: taskWithAuthorSchema,
                        401: t.Object({ error: t.String() }),
                        403: t.Object({ error: t.String() }),
                        404: t.Object({ error: t.String() }),
                    },
                })
                .patch('/:id', taskController.updateTask, {
                    body: createUpdateTaskSchema,
                    response: {
                        200: taskWithAuthorSchema,
                        401: t.Object({ error: t.String() }),
                        403: t.Object({ error: t.String() }),
                        404: t.Object({ error: t.String() }),
                    },
                })
                .delete('/:id', taskController.deleteTask, {
                    response: {
                        200: t.Object({ message: t.String() }),
                        401: t.Object({ error: t.String() }),
                        403: t.Object({ error: t.String() }),
                        404: t.Object({ error: t.String() }),
                    },
                }),
    )
