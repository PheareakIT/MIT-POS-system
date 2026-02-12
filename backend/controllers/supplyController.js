const { Supply } = require("../models/Supply");
const { asyncHandler } = require("../utils/asyncHandler");

exports.findAll = asyncHandler(async (req, res, next) => {
    const queryObject = {}

    const page = req.query.page * 1 || 1
    const limit = req.query.limit * 1 || 10
    const skip = (page - 1) * limit

    if(req.query.search){
        queryObject['$or'] = [
             {
                name: {$regex: req.query.search, $options: 'i'}
             }
        ]
    }

    const docs = await Supply.aggregate([
        {
            $match: queryObject
        },
        {
            $skip: skip
        },
        {
            $limit: limit
        },
        {
            $sort: {createdAt: -1}
        }
    ])

    res.status(200).json({
        status: 'success',
        data: docs
    })
})

exports.findOne = asyncHandler(async (req, res, next) => {
    const doc = await Supply.findById(req.params.id)
    if(!doc){
        const error = new Error('No document found with that ID')
        error.statusCode = 404
        return next(error)
    }
    res.status(200).json({
        status: 'success',
        data: doc
    })
})

exports.create = asyncHandler( async(req, res, next) => {
    const newDoc = await Supply.create(req.body)
    res.status(201).json({
        status: 'success',
        data: newDoc
    })
})

exports.update = asyncHandler( async(req, res, next) => {
    const {id} = req.params
    const updateDoc = await Supply.findOneAndUpdate({_id: id}, req.body,{
        new: true,
        runValidators: true
    })

    if(!updateDoc){
        const error = new Error('No document found with that ID!')
        error.statusCode = 404
        return next(error)
    }

    res.status(200).json({
        status: 'success',
        data: updateDoc
    })
})

exports.remove = asyncHandler( async(req, res, next) => {
    const {id} = req.params
    const deleteDoc = await Supply.findOneAndDelete({_id: id})
  
    if(!deleteDoc){
        const error = new Error('No document found with that ID!')
        error.statusCode = 404
        return next(error)
    }
    res.status(200).json({
        status: 'success',
        data: null
    })
})