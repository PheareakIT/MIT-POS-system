const express = require('express')
const { signup, signin, logout, currentUser, authorization, restrictTo } = require('../controllers/authController')

const authRouter = express.Router()

authRouter.post('/signup',authorization,restrictTo("admin", "super"), signup)
authRouter.post('/signin', signin)
authRouter.get('/logout', authorization ,logout)
authRouter.get('/currentUser',authorization ,currentUser)

module.exports = {
    authRouter
}