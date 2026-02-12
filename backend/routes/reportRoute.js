const express = require('express')
const { stockReport, saleReport, generalReport } = require('../controllers/reportController')
const { restrictTo, authorization } = require('../controllers/authController')
const reportRoute = express.Router()

reportRoute.get('/stock', authorization,restrictTo("admin", "super"), stockReport)
reportRoute.get('/sale',authorization,restrictTo("admin", "super"), saleReport)
reportRoute.get('/general',authorization,restrictTo("admin", "super"), generalReport)


module.exports = {
    reportRoute
}