import { t, type Static } from 'elysia'
import { TaskPlain } from '../../generated/prismabox/Task'
import type { UserResponse } from './auth.type'

export const createUpdateTaskSchema = t.Pick(TaskPlain, ['title'])
export type CreateUpdateTaskBody = Static<typeof createUpdateTaskSchema>

export type ResolvedTask =
    | (Static<typeof TaskPlain> & { author: UserResponse })
    | null

export const taskParamsSchema = t.Object({
    id: t.String(),
})
export type TaskParams = Static<typeof taskParamsSchema>
