import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import db from '../db.js'

//Figure endpoints/ routes
const router = express.Router()

//Register new user endpoint /auth/register
router.post('/register', (req, res) =>{
    const {username, password} = req.body

    //Encrypt password using the bcrypt
    const hashedPassword = bcrypt.hashSync(password, 8)

    //catch errors
    try {
        const insertUser = db.prepare(`INSERT INTO users (username, password)
        VALUES (?, ?)`)
        const result = insertUser.run(username, hashedPassword)

        //now that we have a user, I want to add their first todo for them
        const defaultTodo = `Add your first todo`
        const insertTodo = db.prepare(`INSERT INTO todos (user_id, task)
        VALUES (? , ?)`)
        insertTodo.run(result.lastInsertRowid, defaultTodo)

        //create a token - for creating they own todos for a specific authenticated user
        const token = jwt.sign({ id: result.lastInsertRowid }, process.env.JWT_SECRET, {expiresIn: '24h' })
        res.json({ token })
    }catch (err) {
        console.log(err.message)
        res.sendStatus(583)
    } 

})

router.post('/login', (req, res) =>{
    const {username, password} = req.body

    try {
        const getUser = db.prepare('SELECT * FROM users WHERE username = ?')
        //Get user from the data
        //user will replace the placeholder ? to get back the username 
        const user = getUser.get(username)

        //Case where a user is not returned-- not account
        if (!user) {return res.status(404).send({ message: "User not found"})}

        //check if password is valid
        const passwordIsValid = bcrypt.compareSync(password, user.password)
        //Invalid password
        if (!passwordIsValid) {return res.status(401).send({ message: "Invalid password"})}

        //Successful authentication
        const token = jwt.sign({id: user.id}, process.env.JWT_SECRET,{ expiresIn: '24h'})
        res.json({ token })
    } catch(err) {
        console.log(err.message)
        res.sendStatus(503)
    }
}) 

export default router