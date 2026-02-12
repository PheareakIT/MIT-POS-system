const express = require('express')
const { findAll, create, findOne, update, remove, uploadProductImage, findByCategory } = require('../controllers/productController')
const { authorization, restrictTo } = require('../controllers/authController')

const productRouter = express.Router()

productRouter.route('/')
    .get(authorization,restrictTo("cashier","admin", "super") ,findAll)
    .post(authorization, restrictTo("admin", "super") , uploadProductImage , create)

productRouter.route('/:id')
    .get(authorization,restrictTo("cashier","admin", "super") ,findOne)
    .patch(authorization, restrictTo("admin", "super"), uploadProductImage, update)
    .delete(authorization,restrictTo("admin", "super"), remove)

productRouter.get('/category/:categoryID', findByCategory)

module.exports = {
    productRouter
}