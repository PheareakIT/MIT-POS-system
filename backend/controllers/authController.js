const { User } = require("../models/User");
const { asyncHandler } = require("../utils/asyncHandler");
const bcrypt = require('bcryptjs')
const jwt  = require('jsonwebtoken')

exports.signup = asyncHandler( async (req, res, next) => {
    const hashPassword = await bcrypt.hash(req.body.password, 10)
    const data = {
        ...req.body,
        password : hashPassword
    }
    const user = await User.create(data)
    res.status(201).json({
        message: 'Sign up user successfully!!!',
        user
    })
})

exports.signin = asyncHandler( async (req, res, next) => {
    const {email, password} = req.body

    if(!email && !password){
        const error = new Error("Please provide email and password!");
        error.statusCode = 400;
        return next(error);
    }

    const user = await User.findOne({email}).select('+password')
    const isCorrect = await bcrypt.compare(password, user.password)

    if(!user.status){
       throw new Error('You cannot signin via this user.')
    }
 
    if(!isCorrect){
        const error = new Error('Password incorrect!!!')
        error.statusCode = 400
        return next(error)
    }

    const token = jwt.sign({user_id: user._id},process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_LIFETIME
    })

    
    // Remove password from output
    user.password = undefined;
    
    res.cookie("jwt", token, {
      expires: new Date(
        Date.now() + 90 * 24 * 60 * 60 * 1000
      ),
      httpOnly: true,
      secure: false,
      // sameSite: 'None'
    });
    
    res.status(200).json({
        message: 'Signin user successfully!!!',
        token,
        user,
    })
})

exports.logout = (req, res) => {
  res.cookie("jwt", "loggedout", {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });
  res.status(200).json({ status: "success" });
};

exports.restrictTo = (...roles) => {
    return (req, res, next) => {
        // roles ['admin', 'lead-guide']. role='user'
        if (!roles.includes(req.user.role)){
          const error = new Error('You do not have permission to perform this action')
          error.statusCode = 403
          return next(error);
        }
    
        next();
      };
}

exports.currentUser = asyncHandler(async (req, res, next) => {
  if (req.cookies.jwt) {
    // 1) verify token
    const decoded = jwt.verify(req.cookies.jwt, process.env.JWT_SECRET);
 
    // 2) Check if user still exists
    const currentUser = await User.findById(decoded.user_id);

    // 3) Remove password
    currentUser.password = undefined 

    if (!currentUser) {
      return res.status(401).json({
        message: "invalid token!!",
        result: null,
      });
    }
    return res.status(200).json({
      message: "success",
      result: currentUser,
    });
  }
});

exports.authorization = asyncHandler(async (req, res, next) => {
    // 1) Getting token and check of it's there
    let token;
    if(req.cookies.jwt){
      token = req.cookies.jwt;
    }

    if (!token) {
      const error = new Error(
        "You are not logged in! Please log in to get access."
      );
      error.statusCode = 401;
      return next(error);
    }
  
    // 2) Verification token
    const decoded =  jwt.verify(token,process.env.JWT_SECRET);

    // 3) Check if user still exists
    const currentUser = await User.findById(decoded.user_id);
    if (!currentUser) {
      const error = "The user belonging to this token does no longer exist.";
      error.statusCode = 401;
      return next(error);
    }
  
    // GRANT ACCESS TO PROTECTED ROUTE
    req.user = currentUser;
    // res.locals.user = currentUser;
    next();
  });

