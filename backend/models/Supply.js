const { default: mongoose } = require("mongoose");

const supplySchema = mongoose.Schema({
    name: {
        type: String,
        unique: true,
        required: [true, 'name is require']      
    },
 
    phone: {
        type: String,
        required: [true, 'phone is require']
    },

    address: {
        type: String,
        required: [true, 'address is require']
    },

    createdAt: {
        type: Date,
        default: Date.now()
    }
})

const Supply = mongoose.model('Supply', supplySchema)

module.exports = {
    Supply
}