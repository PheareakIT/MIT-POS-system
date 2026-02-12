const express = require('express')
const { findAll, create, findOne } = require('../controllers/saleController')
const { authorization, restrictTo } = require('../controllers/authController')

const saleRouter = express.Router()

saleRouter.route('/') 
    .get(authorization,restrictTo("cashier","admin", "super"),findAll)
    .post(authorization,restrictTo("cashier", "super"), create)

saleRouter.route('/:id')
    .get(authorization,restrictTo("cashier","admin", "super"),findOne)

module.exports = {
    saleRouter
}
