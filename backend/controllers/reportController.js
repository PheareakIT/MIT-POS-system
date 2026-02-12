const { Product } = require("../models/Product");
const { Sale } = require("../models/Sale");
const { User } = require("../models/User");
const { asyncHandler } = require("../utils/asyncHandler");

exports.generalReport = asyncHandler( async (req, res, next) => {

    const filterBy = req.query.filterBy 


    const startOfToday = new Date(new Date().setHours(0, 0, 0, 0))
    const endOfToday = new Date(new Date().setHours(23, 59, 59, 999))
 

    const todayIncome = await Sale.aggregate([
        {
            $match: {
                transactionDate: {
                  $gte : startOfToday,
                  $lte: endOfToday
                }
            }
        },
        {
            $group: {
                _id: null,
              totalAmountSum: { $sum: "$totalAmount" }, // Sum the totalAmount field
            },
          },
      ])

    const todaySale = await Sale.find(
            {
                transactionDate: {
                    $gte: startOfToday,
                    $lte: endOfToday
                }
            }
    )

    const totalProducts = await Product.countDocuments();
    const totalUsers = await User.countDocuments()

    res.json({
        status: 'success',
        data:{
            todayIncome: todayIncome[0]?.totalAmountSum,
            todaySale: todaySale?.length || 0,
            totalProducts,
            totalUsers
        } 
    })
})

exports.stockReport = asyncHandler( async (req, res, next) => {
    if(!req.query.stockQty){
        throw new Error('Please provide stock qty')
    }
  
    const docs = await Product.aggregate([
        {
            $match: {
                stockQty: {
                    $lte : req.query.stockQty * 1,
                }
            }
        },
    ])

    res.json({
        status: 'success',
        data: docs
    })
})

exports.saleReport = asyncHandler( async (req, res, next) => {

    if(!req.query.startDate || !req.query.endDate){
        throw new Error('Please provide startDate and endDate')
    }

    const docs = await Sale.aggregate([
        {
            $match: {
                transactionDate: {
                  $gte : new Date(req.query.startDate),
                  $lte: new Date(req.query.endDate)
                }
            }
        },
        {
            $lookup: {
              from: "users",
              localField: "userId",
              foreignField: "_id",
              as: "userDetail",
            },
        },
          // Step 4: Unwind productDetail and userDetail to get the matched objects
        { $unwind: { path: "$userDetail", preserveNullAndEmptyArrays: true } },
        {
            $project: {
                "userDetail.password": 0,     // Exclude the password field
            },
        }
      ]);


      const totalIncome = await Sale.aggregate([
        {
            $match: {
                transactionDate: {
                  $gte : new Date(req.query.startDate),
                  $lte: new Date(req.query.endDate)
                }
            }
        },
        {
            $group: {
                _id: null,
              totalAmountSum: { $sum: "$totalAmount" }, // Sum the totalAmount field
            },
          },
      ])

    res.json({
        status: 'success',
        totalAmountSum: totalIncome[0]?.totalAmountSum,
        data: docs
    })
})