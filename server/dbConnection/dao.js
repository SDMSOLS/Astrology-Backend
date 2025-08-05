var mongoose = require("mongoose");
const appointment = require("../models/appointment");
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
  address: require("../models/address"),
  cartAddon: require("../models/cartAddon"),
  cartConstraints: require("../models/cartConstraints"),
  cartFood: require("../models/cartFood"),
  category: require("../models/category"),
  subCategory: require("../models/subCategory"),
  itemCategories: require("../models/itemCategories"),
  commonConstraints: require("../models/commonConstraints"),
  couponType: require("../models/couponType"),
  orderItem: require("../models/orderItem"),
  orderOption: require("../models/orderOption"),
  nearByData: require("../models/nearByData"),
  offer: require("../models/offer"),
  options: require("../models/options"),
  order: require("../models/order"),
  orderAddress: require("../models/orderAddress"),
  point: require("../models/point"),
  review: require("../models/review"),
  reviewData: require("../models/reviewData"),
  type: require("../models/type"),
  user: require("../models/user"),
  vouchers: require("../models/vouchers"),
  faq: require("../models/faq"),
  staticContent: require("../models/staticContent"),
  userRole: require("../models/userRole"),
  userUserRole: require("../models/userUserRole"),
  fileStorage: require("../models/fileStorage"),
  docCategory: require("../models/docCategory"),
  docType: require("../models/docType"),
  gstCategory: require("../models/gstCategory"),
  ownerType: require("../models/docType"),
  manager: require("../models/manager"),
  paymentInformation: require("../models/paymentInformation"),
  phonepePaymentDetails: require("../models/phonepePaymentDetails"),
  coupon: require("../models/coupon"),
  responseAwaited: require("../models/responseAwaited"),
  orderReview: require("../models/orderReview"),
  serviceFee: require("../models/serviceFee"),
  donation: require("../models/donation"),
  timerModal: require("../models/timerModal"),
  couponApplicationRule: require("../models/couponApplicationRule"),
  couponValidation: require("../models/couponValidation"),
  couponCode: require("../models/couponCode"),
  couponGroup: require("../models/couponGroup"),
  blogs: require("../models/blogs"),
  item: require("../models/item"),
  visionMission: require("../models/visionMission"),
  eBook: require("../models/eBook"),
  Nakhyatra: require("../models/Nakhyatra"),
  rasi: require("../models/rasi"),
  appointment: require("../models/appointment"),
  gallery: require("../models/gallery"),
  consultantService: require("../models/consultantService"),
  numerology: require("../models/numerology"),
  numerologyAlphabet: require("../models/numerologyAlphabet"),
  gemologicalAndRudraksha: require("../models/gemologicalAndRudraksha"),
  aboutOfGlory: require("../models/aboutOfGlory"),
  worshipping: require("../models/worshipping"),
  oneStopDestination: require("../models/oneStopDestination"),
  webnair: require("../models/webnair"),
  meditatingThoughts: require("../models/meditatingThoughts"),
  spirituality: require("../models/spirituality"),
  vastuShastraEntry: require("../models/vastuShastraEntry"),
  summaryChartOfNumbers: require("../models/summaryChartOfNumbers"),
  palmistry: require("../models/palmistry"),
  homePageSlider: require("../models/homePageSlider"),
  notification: require("../models/notification"),
  vastuSastraCategory: require("../models/vastuSastraCategory"),
  annuallyPlanetaryEphemeris: require("../models/annuallyPlanetaryEphemeris"),
  myMottoMyCode: require("../models/myMottoMyCode"),
  auspiciousHints: require("../models/auspiciousHints"),
  summaryChartOfMonths: require("../models/summaryChartOfMonths"),
  palmistryResults:require("../models/palmistryResults"),

};
