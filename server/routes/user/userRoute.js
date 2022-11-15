let express = require("express");
let router = express.Router();
var multer = require("multer");
var storage = multer.diskStorage({
  destination: function(req, file, callback) {
    console.log(req.body);
    callback(null, "images");
  },
  filename: function(req, file, callback) {
    var fileName = Date.now() + "." + file.originalname.split(".").pop();
    callback(null, fileName);
  },
});
const maxSize = 300 * 1024 * 1024;
var uploadImg = multer({ storage: storage, limits: {fileSize: maxSize} });
var uploadImage = uploadImg.fields([
  { name: "uploadImages", maxCount: 8 },
  { name: "uploadVideos", maxCount: 8 },
]);
// user services
let user = require("../../services/user/user.service");
router.route("/medicine").get(user.getMedicine);
router.route("/footer-nav").get(user.getFooterNav);
router
  .route("/socialLinks")
  .get(user.getSocialLinks)
  router
  .route("/getAyurvedicContent")
  .get(user.getAyurvedicContent)
  router
  .route("/ayurvedicDetails")
  .get(user.getContentDetailsById);
  router
  .route("/content-alphabet-filter")
  .get(user.getFilterByHeadLine);
  router
  .route("/fn-Get-Sunset")
  .get(user.fnGetSunset);
  router
  .route("/productDetails")
  .get(user.getProductDetailsById);
  router
  .route("/add-to-cart")
  .post(user.addToCart);
  router.route("/userLogin").post(user.userLogin);
  router.route("/forgotPassword").post(user.forgotPassword);
router.route("/getOtpTime").get(user.getOtpTime);
router.route("/verifyOtp").post(user.verifyOtp);
router.route("/resetPassword").post(user.resetPassword);
  router
  .route("/saveUserDetails")
  .post(
    uploadImage,user.saveUserDetails
  );
  /////payment api started-------------------------04/07/2022-----------------------------------------------
  router
  .route("/productPayment")
  .post(uploadImage, user.productPayment);
  router
  .route("/razorPayPayment")
  .post(uploadImage, user.razorPayPayment);
  
  router
  .route("/getPaymentIntent")
  .get(user.retrievePaymentIntent);
  router
  .route("/orderTransferWithRazorpay")
  .post(user.orderWithTransfer);
  router
  .route("/productPaymentConfirm")
  .post(user.productPaymentConfirm);
  router
  .route("/razorPayPaymentDataSave")
  .post(user.razorPayPaymentDataSave);
  router
  .route("/order")
  .post(user.getOrder);
  router.route("/favProduct").post(user.favouriteProduct);
  router.route("/favProduct").get(user.getfavouriteProduct);
  router
  .route("/productReviewByUser")
  .post(uploadImage,user.addProductReview);
  router
  .route("/checkCoupon")
  .get(user.checkCoupon);
  router.route("/product").get(user.getProduct);
  router.route("/contact_us").post(user.contact_us);
module.exports = router;
