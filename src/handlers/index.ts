import type { Request, Response } from "express"
import slug from "slug"
import User from "../models/User"
import { checkPassword, hashPassword } from "../utils/auth"
import { generateJWT } from "../utils/jwt"


export const createAccount = async (req: Request, res: Response) => {



    const { email, password } = req.body

    const userExists = await User.findOne({ email })

    if (userExists) {
        const err = new Error('El usuario ya esta registrado')
        res.status(409).json({ error: err.message })
        return
    }

    const handle = slug(req.body.handle)

    const handleExists = await User.findOne({ handle })

    if (handleExists) {
        const err = new Error('Nombre de usuario no disponible')
        res.status(409).json({ error: err.message })
        return
    }

    const user = new User(req.body)
    user.password = await hashPassword(password)
    user.handle = handle


    await user.save()
    res.status(201).send('Registrado correctamente')

}

export const login = async (req: Request, res: Response) => {

    const { email, password } = req.body

    const user = await User.findOne({ email })
    if (!user) {
        const error = new Error('El usuario no existe')
        res.status(404).json({ error: error.message })
        return
    }

    // comprobar password
    const isPasswordCorrect = await checkPassword(password, user.password)

    if (!isPasswordCorrect) {
        const error = new Error('Password Incorrecto')
        res.status(401).json({ error: error.message })
        return
    }

    const token = generateJWT({ id: user._id })

    res.send(token)

}

export const getUser = async (req: Request, res: Response) => {
    res.json(req.user);

}

export const updateProfile = async (req: Request, res: Response) => {
    try {
        const { description } = req.body
        
        const handle = slug(req.body.handle)
        const handleExists = await User.findOne({ handle })
        if (handleExists && handleExists.email !== req.user.email) {
            const err = new Error('Nombre de usuario no disponible')
            res.status(409).json({ error: err.message })
            return
        }

        // Actualizar el usuario
        req.user.description = description
        req.user.handle = handle
        await req.user.save()
        res.send('Perfil actualizado correctamente')
    } catch (e) {
        const error = new Error('Hubo un error al actualizar el perfil')
        return res.status(500).json({ error: error.message })
    }
}