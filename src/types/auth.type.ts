import { t, type Context, type Static } from 'elysia'
import { UserPlain } from '../../generated/prismabox/User'

export const jwtPayloadSchema = t.Object({
    userId: t.String(),
    email: t.String(),
})
export type AuthPayload = Static<typeof jwtPayloadSchema>

export const userResponseSchema = t.Omit(UserPlain, ['password'])
export type UserResponse = Static<typeof userResponseSchema>

export type AuthContext = Omit<
    Context,
    'status' | 'body' | 'params' | 'query'
> & {
    currentUserPayload: AuthPayload
}
