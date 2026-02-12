const { Product } = require("../models/Product");
const { asyncHandler } = require("../utils/asyncHandler");
const { uploadFile, removeFile } = require("../utils/useStorage");
const { generateProductCode } = require("./counterController");


exports.uploadProductImage = uploadFile.single('imageURL')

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
    // const docs = await Product.find()
    const docs = await Product.aggregate([
        {
            $match: queryObject
        },
        {
            $lookup: {
                from: 'categories',
                localField: 'categoryID',
                foreignField : '_id',
                as: 'category'
            }
        },
        {
            $unwind: {path: '$category'}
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

    const totalItems = await Product.aggregate([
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


exports.findByCategory = asyncHandler(async(req, res, next) => {
        const {categoryID} = req.params;
        const docs = await Product.find({categoryID})
        res.status(200).json({
            status: 'success',
            data: docs
        })
})

exports.findOne = asyncHandler(async (req, res, next) => {
    const doc = await Product.findById(req.params.id).populate('categoryID')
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

exports.create = asyncHandler( async(req , res, next) => {
    const code = await generateProductCode()
    const newDoc = await Product.create({...req.body,code : code, imageURL : req.file?.filename})
    res.status(200).json({ 
        message: 'success',
        data: newDoc
    })
})

exports.update = asyncHandler( async(req, res, next) => {
    const {id} = req.params
    const doc = await Product.findOne({_id: id})

    if(!doc){
        const error = new Error('No document found with that ID!')
        error.statusCode = 404
        return next(error)
    }
   
    if(req.file){
        req.body.imageURL = req.file?.filename
        await removeFile(doc.imageURL)
    }else{
        delete req.body.imageURL 
    }

    const updateDoc = await Product.updateOne({_id: id}, req.body,{
        new: true,
        runValidators: true
    })

    res.status(200).json({
        status: 'success',
        data: updateDoc
    })
})

exports.remove = asyncHandler( async(req, res, next) => {
    const {id} = req.params
    const doc = await Product.findOne({_id: id})
    
    if(!doc){
        const error = new Error('No document found with that ID!')
        error.statusCode = 404
        return next(error)
    }

    await removeFile(doc.imageURL)
    await Product.deleteOne({_id: doc._id})
    
    res.status(200).json({
        status: 'success',
        data: null
    })
})