require('dotenv').config({path: './config.env'})

const bcrypt = require('bcryptjs')
const { User } = require('./models/User')
const { default: mongoose } = require('mongoose')

const run = async () => {
    try{
      // connect to database
      mongoose.connect(`mongodb://127.0.0.1:27017/${process.env.DATABASE}`, {})
      .then(() => console.log('Connected'))
      .catch((err) => console.log('Error: ', err))
      

      const existSuper = await User.findOne({
        email: process.env.SUPER_EMAIL
      })

      const password = process.env.SUPER_PASSWORD

      const salt = await bcrypt.genSalt(10)
      const hashed = await bcrypt.hash(password, salt)

      if (!existSuper) {
        await new User({
          username: process.env.SUPER_USERNAME,
          email: process.env.SUPER_EMAIL,
          password: hashed,
          role: "super"
        }).save()
      }

      console.log('✅ Seeding Succesfull.')
      process.exit(0)
    }catch(error){
        console.error('Error during execution:', error.message)
        process.exitCode = 1 // Indicate failure
    }
}

run()
