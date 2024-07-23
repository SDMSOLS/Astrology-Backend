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
  contact_us: require("../models/contact_us"),
  addon: require("../models/addon"),
  address: require("../models/address"),
  cartAddon: require("../models/cartAddon"),
  cartConstraints: require("../models/cartConstraints"),
  cartFood: require("../models/cartFood"),
  cartVariation: require("../models/cartVariation"),
  category: require("../models/category"),
  subCategory: require("../models/subCategory"),
  itemCategories: require("../models/itemCategories"),
  commonConstraints: require("../models/commonConstraints"),
  couponType: require("../models/couponType"),
  item: require("../models/item"),
  orderItem: require("../models/orderItem"),
  orderAddon: require("../models/orderAddon"),
  orderOption: require("../models/orderOption"),
  // itemVariation: require("../models/itemVatriation"),
  multiRestaurant: require("../models/multiRestaurant"),
  nearByData: require("../models/nearByData"),
  offer: require("../models/offer"),
  offerRestaurant: require("../models/offerRestaurant"),
  options: require("../models/options"),
  order: require("../models/order"),
  orderAddress: require("../models/orderAddress"),
  ownerData: require("../models/ownerData"),
  point: require("../models/point"),
  polygon: require("../models/polygon"),
  promotionType: require("../models/promotionType"),
  restaurant: require("../models/restaurant"),
  restaurantDetail: require("../models/restaurantDetail"),
  review: require("../models/review"),
  reviewData: require("../models/reviewData"),
  rider: require("../models/rider"),
  type: require("../models/type"),
  user: require("../models/user"),
  variation: require("../models/variation"),
  vouchers: require("../models/vouchers"),
  zone: require("../models/zone"),
  variationOption: require("../models/variationOption"),
  variationValues: require("../models/variationValues"),
  faq: require("../models/faq"),
  staticContent: require("../models/staticContent"),
  userRole: require("../models/userRole"),
  userUserRole: require("../models/userUserRole"),
  fssaiDetails: require("../models/fssaiDetails"),
  gstPanDetails: require("../models/gstPanDetails"),
  fileStorage: require("../models/fileStorage"),
  docCategory: require("../models/docCategory"),
  docType: require("../models/docType"),
  gstCategory: require("../models/gstCategory"),
  ownerType: require("../models/docType"),
  weekDays: require("../models/weekDays"),
  bankDetails: require("../models/bankDetails"),
  manager: require("../models/manager"),
  paymentInformation: require("../models/paymentInformation"),
  phonepePaymentDetails: require("../models/phonepePaymentDetails"),
  Recipes: require("../models/Recipes"),
  coupon: require("../models/coupon"),
  foodRule: require("../models/foodRule"),
  banner: require("../models/banner"),
  responseAwaited: require("../models/responseAwaited"),
  favourite: require("../models/favourite"),
  orderReview: require("../models/orderReview"),
  foodType: require("../models/foodType"),
  bulkFood: require("../models/bulkFood"),
  favRestuarant: require("../models/favRestuarant"),
  serviceFee: require("../models/serviceFee"),
  restaurantReview: require("../models/restaurantReview"),
  donation: require("../models/donation"),
  timerModal: require("../models/timerModal"),
  bulkOrder: require("../models/bulkOrder"),
  advanceOrder: require("../models/advanceOrder"),
  couponApplicationRule: require("../models/couponApplicationRule"),
  couponValidation: require("../models/couponValidation"),
  couponCode: require("../models/couponCode"),
  couponGroup: require("../models/couponGroup"),
  deliveryZone: require("../models/deliveryZone"),


};
