const { default: mongoose } = require("mongoose");

const purchaseSchema = mongoose.Schema({
    userID: {
        type: mongoose.Types.ObjectId,
        required: [true, 'user id is require']
    },
    supplyID: {
        type: mongoose.Types.ObjectId,
        required: [true, 'supply id is require']
    },
    purchaseDate: {
        type: mongoose.Types.ObjectId,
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

    note: {
        type: String,
    }
})

const Purchase = mongoose.model('Purchase', purchaseSchema)

module.exports = {
    Purchase
}