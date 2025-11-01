import { PrismaClient } from '../../generated/prisma'

const prisma = new PrismaClient()

export const userModel = {
    async findByEmail(email: string) {
        return prisma.user.findUnique({
            where: { email },
        })
    },

    async create({
        email,
        password,
        name,
    }: {
        email: string
        password: string
        name: string
    }) {
        return prisma.user.create({
            data: {
                email,
                password,
                name,
            },
        })
    },
}
