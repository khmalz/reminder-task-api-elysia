import { taskModel } from '../models/task.model'
import type { AuthContext } from '../types/auth.type'
import type {
    CreateUpdateTaskBody,
    ResolvedTask,
    TaskParams,
} from '../types/task.type'

export const getAllTasks = async ({
    currentUserPayload,
    status,
}: AuthContext & { status: any }) => {
    const userId: string = currentUserPayload.userId
    const tasks = await taskModel.findManyByUserId(userId)

    if (tasks.length === 0) {
        return status(200, { message: 'Tidak ada task' })
    }
    return tasks
}

export const createTask = async ({
    body,
    currentUserPayload,
    status,
}: AuthContext & { body: CreateUpdateTaskBody; status: any }) => {
    const userId: string = currentUserPayload.userId
    const { title }: { title: string } = body

    const newTask = await taskModel.create({ title, userId })
    return status(201, newTask)
}

export const resolveTaskAndUser = async ({
    params,
    currentUserPayload,
}: AuthContext & { params: TaskParams }) => {
    const task = await taskModel.findByIdWithAuthor(params.id)

    return {
        task: task,
        userId: currentUserPayload.userId,
    }
}

export const checkTaskOwnership = ({
    task,
    userId,
    status,
}: AuthContext & {
    task: ResolvedTask
    userId: string
    status: any
}) => {
    if (!task) {
        return status(404, { error: 'Task tidak ditemukan' })
    }
    if (task.authorId !== userId) {
        return status(403, { error: 'Akses ditolak' })
    }
}

export const getTaskById = async ({ task }: { task: ResolvedTask }) => {
    return task!
}

export const updateTask = async ({
    task,
    body,
}: {
    task: ResolvedTask
    body: CreateUpdateTaskBody
}) => {
    const updatedTask = await taskModel.update(task!.id, body)
    return updatedTask
}

export const deleteTask = async ({
    task,
    status,
}: {
    task: ResolvedTask
    status: any
}) => {
    await taskModel.delete(task!.id)
    return status(200, { message: 'Task berhasil dihapus' })
}
