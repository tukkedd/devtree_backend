import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import router from './router'
import { connectDB } from './config/db'
import { corsConfig } from './config/cors'
import { uploadImage } from './handlers';
import { authenticate } from './middleware/auth';

connectDB()

const app = express()

//Cors
app.use(cors(corsConfig))

app.post('/user/image', authenticate, uploadImage); // <-- Antes de express.json()

//leer datos de formulario
app.use(express.json())

app.use('/', router)

export default app