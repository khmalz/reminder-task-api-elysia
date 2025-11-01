import { userModel } from '../models/user.model'
import * as bcrypt from 'bcrypt'

export const register = async ({ body, status }: any) => {
    const { email, password, name } = body

    const existingUser = await userModel.findByEmail(email)

    if (existingUser) {
        return status(409, { error: 'Email sudah terdaftar' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const newUser = await userModel.create({
        email,
        password: hashedPassword,
        name,
    })

    return status(201, newUser)
}

export const login = async ({ body, jwt, status }: any) => {
    const { email, password } = body

    const user = await userModel.findByEmail(email)

    if (!user) {
        return status(401, { error: 'Email atau password salah' })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)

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
}

export const logout = async ({ jwt, bearer, status }: any) => {
    if (!bearer) {
        return status(401, { error: 'Token tidak ditemukan' })
    }

    const payload = await jwt.verify(bearer)

    if (!payload) {
        return status(401, { error: 'Token tidak valid' })
    }

    return { message: 'Logout berhasil' }
}
