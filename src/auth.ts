import { bearer } from '@elysiajs/bearer'
import { jwt } from '@elysiajs/jwt'
import * as bcrypt from 'bcrypt'
import { Elysia, t } from 'elysia'
import { PrismaClient } from '../generated/prisma'
import { UserPlain } from '../generated/prismabox/User'

const prisma = new PrismaClient()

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
    .post(
        '/register',
        async ({ body, status }) => {
            const { email, password, name } = body

            const existingUser = await prisma.user.findUnique({
                where: { email },
            })

            if (existingUser) {
                return status(409, { error: 'Email sudah terdaftar' })
            }

            const hashedPassword = await bcrypt.hash(password, 10)

            const newUser = await prisma.user.create({
                data: {
                    email,
                    password: hashedPassword,
                    name,
                },
            })

            return status(201, newUser)
        },
        {
            body: registerSchema,
            response: {
                201: UserPlain,
                409: t.Object({ error: t.String() }),
            },
        },
    )

    .post(
        '/login',
        async ({ body, jwt, status }) => {
            const { email, password } = body

            const user = await prisma.user.findUnique({
                where: { email },
            })

            if (!user) {
                return status(401, { error: 'Email atau password salah' })
            }

            const isPasswordValid = await bcrypt.compare(
                password,
                user.password,
            )

            if (!isPasswordValid) {
                return status(401, { error: 'Email atau password salah' })
            }

            const payload = {
                userId: user.id,
                email: user.email,
            }

            const token = await jwt.sign(payload)

            return {
                message: 'Login berhasil',
                token: token,
            }
        },
        {
            body: loginSchema,
            response: {
                200: t.Object({
                    message: t.String(),
                    token: t.String(),
                }),
                401: t.Object({ error: t.String() }),
            },
        },
    )

    .post(
        '/logout',
        async ({ jwt, bearer, status }) => {
            if (!bearer) {
                return status(401, { error: 'Token tidak ditemukan' })
            }

            const payload = await jwt.verify(bearer)

            if (!payload) {
                return status(401, { error: 'Token tidak valid' })
            }

            return { message: 'Logout berhasil' }
        },
        {
            response: {
                200: t.Object({ message: t.String() }),
                401: t.Object({ error: t.String() }),
            },
        },
    )
