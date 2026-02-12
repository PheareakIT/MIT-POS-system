const express = require('express')
const { findAll, create, findOne, update, remove } = require('../controllers/categoryController')
const { authorization, restrictTo } = require('../controllers/authController')

const categoryRouter = express.Router()

categoryRouter.route('/')
    .get(authorization,restrictTo("cashier","admin", "super"), findAll)
    .post(authorization,restrictTo("admin", "super"),create)

categoryRouter.route('/:id')
    .get(authorization,restrictTo("cashier","admin", "super"), findOne)
    .patch(authorization,restrictTo("admin", "super"), update)
    .delete(authorization,restrictTo("admin", "super"), remove)

module.exports = {
    categoryRouter
}