exports.sendErrorDev = (err, req,res) => {
    res.status(err.statusCode).json({
        status: err.status,
        err: err,
        message: err.message,
        stack: err.stack
    })
}

exports.sendErrorProd = (err, req, res) => {
        if(err.name === "CastError"){
            err.statusCode = 400
            err.isOpertional = true
            err.message = `Invalid ID ${err.path}: ${err.value}`
        }

        if(err.code === 11000){
            err.statusCode = 400
            err.isOpertional = true
            err.message = `Duplicate field values: ${err.errorResponse.keyValue.name}. Please use another value`
        }

        if(err.isOpertional){
            res.status(500).json({
                status: err.status,
                message: err.message,
            })
        }else{
            res.status(500).json({
                status: err.status,
                message: 'Something went wrong!!',
            })
        }
}

exports.notFound = (err, req, next) => {
        const error  = new Error(`Can't find ${req.originalUrl} on this server`)
        error.status = 'fail'
        error.statusCode = 404
        next(error)
}