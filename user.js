const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  phone: { type: String, unique: true },
  name: String,
  photo: String,
  otp: String,
  pin: String,
  verified: { type: Boolean, default: false }
});

module.exports = mongoose.model("User", UserSchema);
