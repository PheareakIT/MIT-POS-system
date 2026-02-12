const { default: mongoose } = require("mongoose");

const counterSchema = new mongoose.Schema({
    _id: String,
    sequence_value: Number,
  });
  
  // Create a model for the counter
  const Counter = mongoose.model('Counter', counterSchema);

  module.exports = {
     Counter
  }