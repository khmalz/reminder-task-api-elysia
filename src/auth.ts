import { bearer } from '@elysiajs/bearer'
import { jwt } from '@elysiajs/jwt'
import { Elysia, t } from 'elysia'
import { UserPlain } from '../generated/prismabox/User'
import * as authController from './controllers/auth.controller'

const registerSchema = t.Object({
    email: t.String({ format: 'email' }),
    password: t.String({ minLength: 8, error: 'Password minimal 8 karakter' }),
    name: t.String({ maxLength: 255, error: 'Nama harus berupa string' }),
})

const loginSchema = t.Object({
    email: t.String({ format: 'email' }),
    password: t.String(),
})

export const authRoutes = new Elysia({ prefix: '/auth' })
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
    .post('/register', authController.register, {
        body: registerSchema,
        response: {
            201: UserPlain,
            409: t.Object({ error: t.String() }),
        },
    })
    .post('/login', authController.login, {
        body: loginSchema,
        response: {
            200: t.Object({
                message: t.String(),
                token: t.String(),
            }),
            401: t.Object({ error: t.String() }),
        },
    })

    .post('/logout', authController.logout, {
        response: {
            200: t.Object({ message: t.String() }),
            401: t.Object({ error: t.String() }),
        },
    })
