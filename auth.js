const router = require("express").Router();
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const JWT_SECRET = "EXIMIA_SECRET";

router.post("/send-otp", async (req, res) => {
  const { phone } = req.body;
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  let user = await User.findOne({ phone });
  if (!user) user = new User({ phone });

  user.otp = otp;
  await user.save();

  console.log("OTP (SMS Placeholder):", otp);
  res.json({ message: "OTP sent" });
});

router.post("/verify-otp", async (req, res) => {
  const { phone, otp, name } = req.body;
  const user = await User.findOne({ phone });

  if (!user || user.otp !== otp) {
    return res.status(400).json({ error: "Invalid OTP" });
  }

  user.name = name;
  user.verified = true;
  await user.save();

  const token = jwt.sign({ id: user._id }, JWT_SECRET);
  res.json({ token });
});

module.exports = router;


async function sendOTP() {
  const phone = document.getElementById("phone").value;

  await fetch("http://localhost:5000/api/auth/send-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone })
  });

  alert("OTP sent");
}

async function verifyOTP() {
  const phone = document.getElementById("phone").value;
  const otp = document.getElementById("otp").value;
  const name = document.getElementById("name").value;

  const res = await fetch("http://localhost:5000/api/auth/verify-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone, otp, name })
  });

  const data = await res.json();
  localStorage.setItem("token", data.token);
  window.location.href = "chat.html";
}

