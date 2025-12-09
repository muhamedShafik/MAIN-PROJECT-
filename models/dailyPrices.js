// models/User.js
const mongoose = require('mongoose');

const priceSchema = new mongoose.Schema({
  priceDate: {type: Date,require:true},
  pricePerBox: { type: Number,required: true},
  createdBy: { type:mongoose.Schema.Types.ObjectId,ref:'User', require:true },
}, { timestamps: true });

module.exports = mongoose.model('daily_prices', priceSchema);
