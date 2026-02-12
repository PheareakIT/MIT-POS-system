const { default: mongoose } = require("mongoose");

// Define a regular expression for validating email addresses
const emailRegex = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/

const userSchema = mongoose.Schema({
    username: {
        type: String,
        unique: true,
        trim: true,
        required: [true, 'username is require']
    },
    
    email: {
        type: String,
        unique: true,
        trim: true,
        lowercase: true,
        match: [emailRegex, 'Please enter a valid email address'],
        required: [true, 'email is require']
    },

    password: {
        type: String,
        minLength: 6,
        select: false,
        required: [true, 'password is require']
    },
 
    role: {
        type: String,
        enum: ['cashier', 'admin', 'super'],       
        required: [true, 'role is require'] 
    },
    status: {
        type: Boolean,
        default: true
    },
    created_at: {
        type: Date,
        default: Date.now()
    }
})

const User = mongoose.model('User', userSchema)

module.exports = {
    User
}