import express from 'express'
import db from '../db.js'

const router = express.Router()

//Get all todos for logged in user
router.get('/', (req, res) => { 
    const getTodos = db.prepare('SELECT * FROM todos WHERE user_id = ?')
    //doesn't read from the body of the request
    //Logic here is different because of the logic put on the Middleware
    //Middleware intercepts the endpoints receiving the network request
    const todos = getTodos.all(req.userID)
    res.json(todos)
})

//Create a new todo
router.post('/', (req, res) => {
    const { task } = req.body
    const insertTodo = db.prepare(`INSERT INTO todos (user_id, task) VALUES (?, ?)`)
    const result = insertTodo.run(req.userID, task)

    res.json({id: result.lastInsertRowid, task, completed: 0 })
})

//Update todo
router.put('/:id', (req, res) => {
    const {completed} = req.body
    const { id } = req.params

    const updatedTodo = db.prepare('UPDATE todos SET completed = ? WHERE id = ?')
    updatedTodo.run(completed, id)

    res.json({ message: "Todo completed"})
})

//Delete todo
router.delete('/:id', (req, res) => {
    const { id } = req.params
    const userID = req.userID
    const deleteTodo = db.prepare(`DELETE FROM todos WHERE id = ? AND user_id = ?`)
    deleteTodo.run(id, userID)
    res.send({ message: "Todo deleted"})
})

export default router