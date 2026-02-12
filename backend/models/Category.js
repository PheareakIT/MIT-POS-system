const { default: mongoose } = require("mongoose");

const categorySchema = mongoose.Schema({
    name: {
        type: String,
        unique: true,
        required: [true, 'name is require']
    },
    note: {
        type: String,
    },
    createdAt: {
        type: Date,
        default: Date.now()
    }
})

const Category = mongoose.model('Category', categorySchema)
module.exports = {
    Category
}