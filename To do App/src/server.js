import express from 'express'
import path, {dirname} from 'path'
import { fileURLToPath } from 'url'
import authRoutes from './routes/authRoutes.js'
import todoRoutes from './routes/todoRoutes.js'
import authMiddleware from './middleware/authMiddleware.js'

const app = express()
const PORT = process.env.PORT || 5001

//GET the file path from the url of the current module
const __filename = fileURLToPath(import.meta.url)
//GET the directory name from the file path
// tell OS where the file is found 
const __dirname = dirname(__filename)

//Serves the HTML file from the /public directory
//Tells express to serve all files from the public folder as static assets
// Any request for the css files will be resolved to the public directory
//Use Middleware 
app.use(express.static(path.join(__dirname, '../public' )))

//Configure app to use and expect json request-- CRUD
app.use(express.json())

//Serving the HTML file from /public dir
app.get('/', (req, res) =>
{
    res.sendFile(path.join(__dirname, 'public', 'index.html'))
})


// Routers
//Use any routes from the path /auth
app.use('/auth', authRoutes)
app.use('/todos', authMiddleware, todoRoutes)

app.listen(PORT, () => {
    console.log(`Server listening to port: ${PORT}`)
})