const express = require('express')
const { findAll, create, findOne, update, remove } = require('../controllers/supplyController')

const supplyRouter = express.Router()

supplyRouter.route('/')
    .get(findAll)
    .post(create)

supplyRouter.route('/:id')
    .get(findOne)
    .patch(update)
    .delete(remove)

module.exports = {
    supplyRouter
}