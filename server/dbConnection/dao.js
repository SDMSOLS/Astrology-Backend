var mongoose = require("mongoose");
var config = require("../helpers/config")();
mongoose.Promise = global.Promise;
mongoose.connection.openUri(config.DB_URL, {
  useNewUrlParser: true,
});

/*********** Events of mongoose connection. ****************/
// CONNECTION EVENTS
// When successfully connected
mongoose.connection.on("connected", () => {
  console.log("Mongoose default connection open to " + config.DB_URL);
});

// If the connection throws an error
mongoose.connection.on("error", (err) => {
  console.log("Mongoose default connection error: " + err);
});
// When the connection is disconnected
mongoose.connection.on("disconnected", () => {
  console.log("Mongoose default connection disconnected");
});
// If the Node process ends, close the Mongoose connection
process.on("SIGINT", () => {
  mongoose.connection.close(() => {
    console.log(
      "Mongoose default connection disconnected through app termination"
    );
    process.exit(0);
  });
});

module.exports = {
  admin: require("../models/adminModel/admin"),
  plantRules: require("../models/adminModel/plantRules"),
  medicine: require("../models/adminModel/medicine"),
  plantFooter: require("../models/userModel/plantFooter"),
  socialLinks: require("../models/adminModel/socialLinks"),
  plantContent: require("../models/adminModel/plantContent"),
  product: require("../models/adminModel/product"),
  seller: require("../models/adminModel/seller"),
  productImage: require("../models/adminModel/productImage"),
  subCategory: require("../models/adminModel/subCategory"),
  category: require("../models/adminModel/category"),
  ayurvedicCategory: require("../models/adminModel/ayurvedicCategory"),
  carrier: require("../models/adminModel/carrier"),
  cart: require("../models/adminModel/cart"),
  user: require("../models/adminModel/user"),
  coupon: require("../models/adminModel/coupon"),
  payment: require("../models/userModel/payment"),
  orderDetails: require("../models/userModel/orderDetails"),
  favouriteProduct: require("../models/userModel/favourite"),
  orderReview: require("../models/userModel/orderReview"),
  orderEntry: require("../models/userModel/orderEntry"),
  contact_us: require("../models/userModel/contact_us"),
  about_us: require("../models/adminModel/about_us"),
  contentDeliveryLocation: require("../models/adminModel/contentDeliveryLocation"),
  role: require("../models/userModel/role"),
  location: require("../models/userModel/location"),
  personalInformation: require("../models/userModel/personalInformation"),
  carrier: require("../models/adminModel/carrier"),
};
