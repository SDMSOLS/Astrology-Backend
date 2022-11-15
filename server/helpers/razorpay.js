require("dotenv").config;
let Razorpay = require('razorpay');
const razor_key = process.env.RAZORPAY_KEY;
const razor_secret =process.env.RAZORPAY_SECRET;

var instance = new Razorpay({
    key_id: razor_key,
    key_secret: razor_secret
});

let RazorpayConfig = new Razorpay({
    key_id: razor_key,
    key_secret: razor_secret
});

module.exports.config = RazorpayConfig;
module.exports.instance = instance;