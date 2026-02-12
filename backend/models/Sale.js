const { default: mongoose } = require("mongoose");

const schemaSale = mongoose.Schema({
    userID: {
        type: mongoose.Types.ObjectId,
        required: [true, 'user id require']
    },
    invoiceNumber: {
        type: String,
        unique: true,
        required: [true, 'invoice number is require']
    },
    transactionDate: {
        type: Date,
        required: [true, 'date is require'],
        default: Date.now()
    },

    totalAmount: {
        type: Number,
        required: [true, 'total price is require']
    },

    items: [
        {
          productId: mongoose.Types.ObjectId,
          quantity: Number,
          unitPrice: Number,
          totalPrice: Number,
        },
    ],
})

const Sale = mongoose.model('Sale', schemaSale)

module.exports = {
    Sale
}