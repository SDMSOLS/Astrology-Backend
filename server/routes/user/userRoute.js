let express = require("express");
let router = express.Router();
const phonePeController = require('../../controllers/phonePeController');
const googleMapController = require('../../controllers/googleMapController');
let auth = require("../../helpers/auth");

var multer = require("multer");
var storage = multer.diskStorage({
  destination: function (req, file, callback) {
    console.log(req.body);
    callback(null, "images");
  },
  filename: function (req, file, callback) {
    var fileName = Date.now() + "." + file.originalname.split(".").pop();
    callback(null, fileName);
  },
});
const maxSize = 300 * 1024 * 1024;
var uploadImg = multer({ storage: storage, limits: { fileSize: maxSize } });
var uploadImage = uploadImg.fields([
  { name: "uploadImages", maxCount: 8 },
  { name: "uploadVideos", maxCount: 8 },
  { name: "restaurantImage", maxCount: 1 },
  { name: "profilePicture", maxCount: 1 },
  { name: "DocUpload", maxCount: 1 }
]);
// user services
let user = require("../../services/user/user.service");

router.route("/contact_us")
  .post(uploadImage, user.contact_us);

router.route("/createUserAccount")
  .post(uploadImage, user.createUserAccount);

router.route("/saveUserDataSave")
  .post(uploadImage, user.saveUserDataSave);

router.route("/userLogin").post(user.userLogin);

router.route("/getRestaurant").get(user.getRestaurant);

router.route("/getRestaurantInHomePage").get(user.getRestaurantInHomePage);


router.route("/getRestaurantSearchListPage").post(user.getRestaurantSearchListPage);

router.route("/getRestaurantInSubCategoryOnly").post(user.getRestaurantInSubCategoryOnly);


router.route("/getSubCategoryForHomePage").get(user.getSubCategoryForHomePage);



router
  .route("/acceptPaymentAxios")
  .post(phonePeController.acceptPaymentAxios);

  router
  .route("/acceptBulkPaymentAxios")
  .post(phonePeController.acceptBulkPaymentAxios);

router
  .route("/paymentStatus")
  .post(phonePeController.paymentStatus);

router.route("/userUpdateProfile")
  .put(user.userUpdateProfile);

router.route("/userForgotPassword")
  .post(uploadImage, user.userForgotPassword);
router.route("/userGetOtpTime").get(user.userGetOtpTime);
router.route("/userVerifyOtp").post(user.userVerifyOtp);
router.route("/userResetPassword").post(user.userResetPassword);

router.route("/favProduct").post(user.favouriteProduct);
router.route("/favProduct").get(user.getfavouriteProduct);

router.route("/favProduct/:id").delete(
  // verifyAdmin.authenticateAdmin, 
  user.deleteFavProduct);


router.route("/createUserAddress")
  .put(user.createUserAddress);

///Payment Part Start
router
  .route("/phonepePaymentDataSave")
  .post(uploadImage, user.phonepePaymentDataSave);

router.route("/Rider")
  .post(uploadImage, user.addRider)
  .put(uploadImage, user.updateRiderProfile);

// router.route("/createRiderAccount")
//   .post(uploadImage, user.createRiderAccount);

router.route("/getMyOrder").get(user.getMyOrder);

router.route("/getRiderMyOrder").get(user.getRiderMyOrder);

router.route("/createRiderAccount")
  .get(uploadImage, user.getRiderList)
  .post(uploadImage, user.createRiderAccount);

router.route("/getRiderListForAssign")
  .get(uploadImage, user.getRiderListForAssign);



router.route("/productReviewByUser")
  .get(user.getProductReviewById)
  .post(uploadImage, user.addProductReview);

router.route("/getMyOrderDetails")
  .get(user.getMyOrderDetails);
// .post(uploadImage,user.addProductReview);


router
  .route("/deleteAddress")
  .put(uploadImage, user.deleteAddress);

router.route("/riderLogin").post(user.riderLogin);

router.route("/riderForgotPass")
  .post(uploadImage, user.riderForgotPass);
router.route("/riderGetOtpTime").get(user.riderGetOtpTime);
router.route("/riderVerifyOtp").post(user.riderVerifyOtp);
router.route("/riderResetPassword").post(user.riderResetPassword);


router
  .route("/submitRefundMoneyRequest")
  .post(phonePeController.submitRefundMoneyRequest);

router.route("/getItemsList")
  .post(uploadImage, user.getItemsList);

router.route("/getAddToCardUserAdressToRestaurantDistance")
  .post(uploadImage, user.getAddToCardUserAdressToRestaurantDistance);



router.route("/riderOrderOtp")
  .post(uploadImage, user.riderOrderOtp);


router
  .route("/restaurantEnableButton")
  .post(user.restaurantEnableButton);

router.route("/getRestaurantList").get(user.getRestaurantList);

router
  .route("/getAdvanceBookingProduct")
  .post(uploadImage, user.getAdvanceBookingProduct);

router.route("/getUserReview").get(user.getUserReview);


router.route("/favRestuarant").get(user.getFavRestuarant)
  .post(uploadImage, user.favRestuarant);



router.route("/favRestuarant/:id").delete(
  user.deleteFavResturant);

router
  .route("/getResturantRelatedProductinUser")
  .post(uploadImage, user.getResturantRelatedProductinUser);

router
  .route("/getItemForResturantRelatedProductinCart")
  .post(uploadImage, user.getItemForResturantRelatedProductinCart);

  router
  .route("/getDistanceData")
  .post(uploadImage, user.getDistanceData);

router
  .route("/getDistanceKmInResturant")
  .post(uploadImage, user.getDistanceKmInResturant);

router.route("/restaurantReviewByUser")
  .get(user.getRestaurantReviewById)
  .post(uploadImage, user.addRestaurantReview);

router.route("/reOrder").post(user.reOrder);

router.route("/timerApi")
.get(user.getTimervalue)
.post(user.timerChange);

router.route("/advanceBookingFoodSubmit")
  .post(uploadImage, user.advanceBookingFoodSubmit);

  router.route("/assignedPriceBulkFoodList").get(user.assignedPriceBulkFoodList);

  router.route("/mobileOtpCheck")
  .post(uploadImage, user.mobileOtpCheck);

  router
  .route("/bulkPhonepePaymentDataSave")
  .post(uploadImage, user.bulkPhonepePaymentDataSave);

  router
  .route("/checkCoupon")
  .get(uploadImage, user.checkCoupon);

  router.route("/getServiceFeeInUser").get(user.getServiceFeeInUser);

module.exports = router;
