import { PrismaClient } from '../../generated/prisma'

const prisma = new PrismaClient()

export const taskModel = {
    async findManyByUserId(userId: string) {
        return prisma.task.findMany({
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
    },

    /**
     * Membuat task baru untuk user
     */
    async create(data: { title: string; userId: string }) {
        return prisma.task.create({
            data: {
                title: data.title,
                authorId: data.userId,
            },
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
    },

    /**
     * Mencari satu task berdasarkan ID-nya
     * (Untuk digunakan di guard/validasi)
     */
    async findById(taskId: string) {
        return prisma.task.findUnique({
            where: { id: taskId },
        })
    },

    /**
     * Mencari satu task (lengkap) berdasarkan ID
     * (Untuk rute GET /:id)
     */
    async findByIdWithAuthor(taskId: string) {
        return prisma.task.findUnique({
            where: { id: taskId },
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
    },

    async update(taskId: string, data: { title?: string }) {
        return prisma.task.update({
            where: { id: taskId },
            data: data,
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
    },

    async delete(taskId: string) {
        return prisma.task.delete({
            where: { id: taskId },
        })
    },
}
