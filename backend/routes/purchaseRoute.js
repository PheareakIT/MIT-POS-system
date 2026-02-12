const express = require('express')
const { findAll, create, findOne, update, remove } = require('../controllers/purchaseController')
const purchaseRouter = express.Router()

purchaseRouter.route('/')
    .get(findAll)
    .post(create)

purchaseRouter.route('/:id')
    .get(findOne)
    .patch(update)
    .delete(remove)

module.exports = {
    purchaseRouter
}