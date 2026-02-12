const { default: mongoose } = require("mongoose");
const { Product } = require("../models/Product");
const { Sale } = require("../models/Sale");
const { asyncHandler } = require("../utils/asyncHandler");
const { getNextInvoiceNumber } = require("./counterController");

exports.findAll = asyncHandler(async (req, res, next) => {
    const queryObject = {}

    const page = req.query.page * 1 || 1
    const limit = req.query.limit * 1 || 10
    const skip = (page - 1) * limit

    if(req.query.search){
        queryObject['$or'] = [
             {
                invoiceNumber: {$regex: req.query.search, $options: 'i'}
             }
        ]
    }

    const docs = await Sale.aggregate([
        // Step 1: Unwind items to work on each item separately
        // { $unwind: "$items" },
      
        // Step 2: Lookup product details based on productId in items
        // {
        //   $lookup: {
        //     from: "products",
        //     localField: "items.productId",
        //     foreignField: "_id",
        //     as: "productDetail",
        //   },
        // },
      
        // Step 3: Lookup user details
        {
          $lookup: {
            from: "users",
            localField: "userID",
            foreignField: "_id",
            as: "userDetail",
          },
        },
      
        // Step 4: Unwind productDetail and userDetail to get the matched objects
        // { $unwind: { path: "$productDetail", preserveNullAndEmptyArrays: true } },
        { $unwind: { path: "$userDetail", preserveNullAndEmptyArrays: true } },
      
        // Step 5: Lookup category details using categoryID from productDetail
        // {
        //   $lookup: {
        //     from: "categories",
        //     localField: "productDetail.categoryID",
        //     foreignField: "_id",
        //     as: "categoryDetail",
        //   },
        // },
      
        // Step 6: Unwind categoryDetail to merge it into the product details
        // { $unwind: { path: "$categoryDetail", preserveNullAndEmptyArrays: true } },
      
        // Step 7: Nest product and category details into each item
        // {
        //   $addFields: {
        //     "items.product": {
        //       _id: "$productDetail._id",
        //       name: "$productDetail.name",
        //       code: "$productDetail.code",
        //       imageURL: "$productDetail.imageURL",
        //       salePrice: "$productDetail.salePrice",
        //       costPrice: "$productDetail.costPrice",
        //     },
        //     "items.category": {
        //       _id: "$categoryDetail._id",
        //       name: "$categoryDetail.name",
        //       description: "$categoryDetail.description",
        //     },
        //   },
        // },
      
        // Step 8: Group items back into an array under their respective sale document
        // {
        //   $group: {
        //     _id: "$_id",
        //     userID: { $first: "$userID" },
        //     invoiceNumber: { $first: "$invoiceNumber" },
        //     transactionDate: { $first: "$transactionDate" },
        //     paymentMethod: { $first: "$paymentMethod" },
        //     totalAmount: { $first: "$totalAmount" },
        //     createdAt: { $first: "$createdAt" },
        //     userDetail: { $first: "$userDetail" },
        //     items: { $push: "$items" },
        //   },
        // },
      
        // Optional: Sort the results if needed
        { $sort: { createdAt: -1 } },
      
        // Optional: Apply skip and limit for pagination
        { $skip: skip },
        { $limit: limit },
      ]);

      const totalItems = await Sale.aggregate([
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

exports.findOne = asyncHandler(async (req, res, next) => {
   
    const docs = await Sale.aggregate([
        {
            $match: {
                _id:  new mongoose.Types.ObjectId(req.params.id)
            }
        },
        // Step 1: Unwind items to work on each item separately
        { $unwind: "$items" },
      
        // Step 2: Lookup product details based on productId in items
        {
          $lookup: {
            from: "products",
            localField: "items.productId",
            foreignField: "_id",
            as: "productDetail",
          },
        },
      
        // Step 3: Lookup user details
        {
          $lookup: {
            from: "users",
            localField: "userID",
            foreignField: "_id",
            as: "userDetail",
          },
        },
      
        // Step 4: Unwind productDetail and userDetail to get the matched objects
        { $unwind: { path: "$productDetail", preserveNullAndEmptyArrays: true } },
        { $unwind: { path: "$userDetail", preserveNullAndEmptyArrays: true } },
      
        // Step 5: Lookup category details using categoryID from productDetail
        {
          $lookup: {
            from: "categories",
            localField: "productDetail.categoryID",
            foreignField: "_id",
            as: "categoryDetail",
          },
        },
      
        // Step 6: Unwind categoryDetail to merge it into the product details
        { $unwind: { path: "$categoryDetail", preserveNullAndEmptyArrays: true } },
      
        // Step 7: Nest product and category details into each item
        {
          $addFields: {
            "items.product": {
              _id: "$productDetail._id",
              name: "$productDetail.name",
              code: "$productDetail.code",
              imageURL: "$productDetail.imageURL",
              salePrice: "$productDetail.salePrice",
              costPrice: "$productDetail.costPrice",
            },
            "items.category": {
              _id: "$categoryDetail._id",
              name: "$categoryDetail.name",
              description: "$categoryDetail.description",
            },
          },
        },
      
        // Step 8: Group items back into an array under their respective sale document
        {
          $group: {
            _id: "$_id",
            userID: { $first: "$userID" },
            invoiceNumber: { $first: "$invoiceNumber" },
            transactionDate: { $first: "$transactionDate" },
            totalAmount: { $first: "$totalAmount" },
            userDetail: { $first: "$userDetail" },
            items: { $push: "$items" },
          },
        },      
      ]);
     
    res.status(200).json({
        status: 'success',
        data: docs[0]
    })
})

exports.create = asyncHandler( async(req, res, next) => {

    //check stock product before add sale
    for(let item of req.body.items){
        const product = await Product.findById(item.productId);

        if (!product) {
           const error = new Error('Product found with that Id!!')
           error.statusCode = 404
           return next(error)
        }

        if (product.stockQty < item.quantity) {
            const error = new Error(`Insufficient stock for product: ${product.name}`)
            error.statusCode = 404
            return next(error)
        }
    }

    // sum totalprice 
    const totalAmount =  req.body.items.reduce((sum, item) => sum + item.totalPrice, 0)
    
    // generate invoice number
    const invoiceNumber = await getNextInvoiceNumber()

    // create new sale
    const newDoc = await Sale.create({...req.body, totalAmount,invoiceNumber , userID : req.user?._id})
    
    // កាត់ Stock Product
    newDoc.items.forEach( async (item) => {
        const product = await Product.findOne({_id: item.productId}).select('+stockQty')
        const newStock = product.stockQty - item.quantity
        await Product.updateOne({_id: item.productId}, {stockQty: newStock})
    })
    
    res.status(200).json({
        status: 'success',
        data: newDoc
    })
})

exports.update = asyncHandler( async(req, res, next) => {
    res.send('Update')
})

exports.remove = asyncHandler( async(req, res, next) => {
    const {id} = req.params
    const deleteDoc = await Sale.findOne({_id: id})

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