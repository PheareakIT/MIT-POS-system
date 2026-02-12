const { User } = require("../models/User");
const { asyncHandler } = require("../utils/asyncHandler");

exports.findAll = asyncHandler( async (req, res, next) => {
    const queryObject = {}

    const page = req.query.page * 1 || 1
    const limit = req.query.limit * 1 || 25
    const skip = (page - 1) * limit

    if(req.query.search){
        queryObject['$or'] = [
            { 
                username: {$regex: req.query.search, $options: 'i'}
            }
        ]
    }
    
    if (req.user.role === 'admin') {
        queryObject['role'] = { $ne: 'super' }; // Exclude super admin
    }

    queryObject['_id'] = { $ne: req.user._id }

    const docs = await User.aggregate([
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
            $sort: {
                createdAt: -1
            }
        },
        {
            $project: {
                password: 0,
            }
        }
    ])

    const totalItems = await User.aggregate([
        {
          $match: queryObject,
        },
    ])
    const totalPages = Math.ceil(totalItems.length / limit)

    res.status(200).json({
        status: 'success',
        totalPages,
        data: docs
    })
})

exports.findOne = asyncHandler( async (req, res, next) => {
    const doc = await User.findOne({_id: req.params.id})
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

exports.update = asyncHandler( async (req, res, next) => {
    const {id} = req.params
    const user  = await User.findOne({_id: id})
    // console.log(user)
    if(!user){
        const error = new Error('No document found with that ID!')
        error.statusCode = 404
        return next(error)
    }

    if(req.user.role === "admin"  &&  (user.role === "admin" || user.role === "super") ){
        const error = new Error('You do not have permission to operation!')
        error.statusCode = 404
        return next(error)
    }

    const updateDoc = await User.findOneAndUpdate({_id: id}, req.body,{
        new: true,
        runValidators: true
    })

    res.status(200).json({
        status: 'success',
        data: updateDoc,
    });
})

exports.remove = asyncHandler( async (req, res, next) => {
    const {id} = req.params
    const user  = await User.findOne({_id: id})
    // console.log(user)
    if(!user){
        const error = new Error('No document found with that ID!')
        error.statusCode = 404
        return next(error)
    }

    if(req.user.role === "admin"  &&  (user.role === "admin" || user.role === "super") ){
        const error = new Error('You do not have permission to operation!')
        error.statusCode = 404
        return next(error)
    }
 
    const updateDoc = await User.deleteOne({_id: id})

    res.status(200).json({
        status: 'success',
        data: updateDoc,
    }); 
})

