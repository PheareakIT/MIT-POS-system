const express = require('express')
const { findAll, findOne, remove, update } = require('../controllers/userController')
const { restrictTo, authorization } = require('../controllers/authController')

const userRouter = express.Router()

userRouter.route('/')
    .get(authorization, restrictTo("admin", "super"), findAll)

userRouter.route('/:id')
    .get(authorization, restrictTo("admin", "super"),findOne)
    .delete(authorization ,restrictTo("admin", "super"), remove)
    .patch(authorization ,restrictTo("admin", "super"), update)

module.exports = {
    userRouter
}