const { sendErrorDev, sendErrorProd } = require("../controllers/errorController")

const errorHandler = (err, req, res, next) => {
    err.statusCode = err.statusCode || 500
    err.status = err.status || 'error'

    if(process.env.NODE_ENV === 'development'){
        sendErrorDev(err,req,res)
    }

    if(process.env.NODE_ENV === 'production'){
        sendErrorProd(err, req, res)
    } 
}

module.exports = {
    errorHandler
}