import bearer from '@elysiajs/bearer'
import jwt from '@elysiajs/jwt'
import { Elysia, t } from 'elysia'
import { PrismaClient } from '../generated/prisma'
import { TaskPlain } from '../generated/prismabox/Task'
import { UserPlain } from '../generated/prismabox/User'

const prisma = new PrismaClient()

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
    .get(
        '/',
        async ({ currentUserPayload, status }) => {
            const userId = currentUserPayload.userId

            const tasks = await prisma.task.findMany({
                where: { authorId: userId },
                include: {
                    author: {
                        select: {
                            id: true,
                            email: true,
                            name: true,
                        },
                    },
                },
            })

            if (tasks.length === 0) {
                return status(200, { message: 'Tidak ada task' })
            }

            return tasks
        },
        {
            response: {
                200: t.Union([
                    t.Array(taskWithAuthorSchema),
                    t.Object({ message: t.String() }),
                ]),
                401: t.Object({ error: t.String() }),
            },
        },
    )
    .post(
        '/',
        async ({ body, currentUserPayload, status }) => {
            const userId = currentUserPayload.userId
            const { title } = body

            const newTask = await prisma.task.create({
                data: {
                    title,
                    authorId: userId,
                },
                include: {
                    author: true,
                },
            })

            return status(201, newTask)
        },
        {
            body: createUpdateTaskSchema,
            response: {
                201: taskWithAuthorSchema,
                401: t.Object({ error: t.String() }),
            },
        },
    )
    .guard(
        {
            params: t.Object({
                id: t.String(),
            }),
        },
        app =>
            app
                .resolve(async ({ params, currentUserPayload }) => {
                    const task = await prisma.task.findUnique({
                        where: { id: params.id },
                    })

                    return {
                        task: task,
                        userId: currentUserPayload.userId, // Teruskan userId
                    }
                })
                .onBeforeHandle(({ task, userId, status }) => {
                    if (!task) {
                        return status(404, { error: 'Task tidak ditemukan' })
                    }

                    if (task.authorId !== userId) {
                        return status(403, { error: 'Akses ditolak' })
                    }
                })
                .get(
                    '/:id',
                    async ({ params }) => {
                        const task = await prisma.task.findUnique({
                            where: { id: params.id },
                            include: { author: true },
                        })

                        return task!
                    },
                    {
                        response: {
                            200: taskWithAuthorSchema,
                            401: t.Object({ error: t.String() }),
                            403: t.Object({ error: t.String() }),
                            404: t.Object({ error: t.String() }),
                        },
                    },
                )
                .patch(
                    '/:id',
                    async ({ task, body }) => {
                        const updatedTask = await prisma.task.update({
                            where: { id: task!.id },
                            data: body,
                            include: { author: true },
                        })
                        return updatedTask
                    },
                    {
                        body: createUpdateTaskSchema,
                        response: {
                            200: taskWithAuthorSchema,
                            401: t.Object({ error: t.String() }),
                            403: t.Object({ error: t.String() }),
                            404: t.Object({ error: t.String() }),
                        },
                    },
                )

                .delete(
                    '/:id',
                    async ({ task, status }) => {
                        await prisma.task.delete({
                            where: { id: task!.id },
                        })

                        return status(200, { message: 'Task berhasil dihapus' })
                    },
                    {
                        response: {
                            200: t.Object({ message: t.String() }),
                            401: t.Object({ error: t.String() }),
                            403: t.Object({ error: t.String() }),
                            404: t.Object({ error: t.String() }),
                        },
                    },
                ),
    )
