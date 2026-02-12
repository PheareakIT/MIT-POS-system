const { default: mongoose } = require("mongoose");
const { app } = require("./app");
const dotenv = require('dotenv')

// init dotenv
dotenv.config({path: './config.env'})

// variable
const PORT = process.env.PORT || 5001
const DATABASE = process.env.DATABASE
const IP = process.env.IP


// connect to database
mongoose.connect(`mongodb://127.0.0.1:27017/${DATABASE}`, {})
.then(() => console.log('Connected'))
.catch((err) => console.log('Error: ', err))

// listen to app
app.listen(PORT,() => {
    console.log(`Server running on http://localhost:${PORT}`)
})
