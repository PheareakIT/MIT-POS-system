const { asyncHandler } = require("../utils/asyncHandler");

exports.findAll = asyncHandler(async (req, res, next) => {
    res.send('Find all')
})

exports.findOne = asyncHandler(async (req, res, next) => {
    res.send('Find One')
})

exports.create = asyncHandler( async(req, res, next) => {
    res.send('Create')
})

exports.update = asyncHandler( async(req, res, next) => {
    res.send('Update')
})

exports.remove = asyncHandler( async(req, res, next) => {
    res.send('Update')
})
