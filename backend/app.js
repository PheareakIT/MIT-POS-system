const express = require('express')
const cors = require('cors')
const path = require('path')
const cookieParser = require('cookie-parser')
const { errorHandler } = require('./middlewares/errorHandler')
const { authRouter } = require('./routes/authRoute')
const { notFound } = require('./controllers/errorController')
const { supplyRouter } = require('./routes/supplyRoute')
const { categoryRouter } = require('./routes/categoryRoute')
const { productRouter } = require('./routes/productRoute')
const { saleRouter } = require('./routes/saleRoute')
const { purchaseRouter } = require('./routes/purchaseRoute')
const { reportRoute } = require('./routes/reportRoute')
const { userRouter } = require('./routes/userRoute')
const app = express()

// middleware
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}))
app.use(express.json())
app.use(express.urlencoded({extended: true}))
app.use(cookieParser())
app.use('/', express.static(path.join(__dirname, 'public', 'images')));

// router
app.use('/api/auth', authRouter)
app.use('/api/supply', supplyRouter)
app.use('/api/category', categoryRouter)
app.use('/api/product', productRouter)
app.use('/api/sale', saleRouter )
app.use('/api/purchase', purchaseRouter)
app.use('/api/report', reportRoute)
app.use('/api/user', userRouter)
app.use('*', notFound)
app.use(errorHandler)

module.exports = {
    app
}
