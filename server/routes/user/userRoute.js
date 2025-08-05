let express = require("express");
let router = express.Router();
const phonePeController = require('../../controllers/phonePeController');
const googleMapController = require('../../controllers/googleMapController');
const sendResponse = require("../../helpers/responseHandler");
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

router
  .route("/acceptPaymentAxios")
  .post(phonePeController.acceptPaymentAxios);

router
  .route("/acceptMemberShipPaymentAxios")
  .post(phonePeController.acceptMemberShipPaymentAxios);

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

///Payment Part Start
router
  .route("/phonepePaymentDataSave")
  .post(uploadImage, user.phonepePaymentDataSave);

// router.route("/createRiderAccount")
//   .post(uploadImage, user.createRiderAccount);

router.route("/getMyOrder").get(user.getMyOrder);




router.route("/productReviewByUser")
  .get(user.getProductReviewById)
  .post(uploadImage, user.addProductReview);

router.route("/getMyOrderDetails")
  .get(user.getMyOrderDetails);
// .post(uploadImage,user.addProductReview);



router
  .route("/submitRefundMoneyRequest")
  .post(phonePeController.submitRefundMoneyRequest);

router.route("/getItemsList")
  .post(uploadImage, user.getItemsList);


router.route("/getUserReview").get(user.getUserReview);


router.route("/mobileOtpCheck")
  .post(uploadImage, user.mobileOtpCheck);


router
  .route("/checkCoupon")
  .get(uploadImage, user.checkCoupon);


router.route("/createuserAccount")
  // .get(uploadImage, user.getRiderList)
  .post(uploadImage, user.createUserAccount);

router.route("/adduser")
  .post(uploadImage, user.addUser)
  /* .put(uploadImage, user.updateRiderProfile) */;

// router
// .route("/getBlogs")
// .get(uploadImage, user.getBlogs)
// .post(uploadImage,user.addBlogs);

router.route("/getSubCategoryForHomePage").get(user.getSubCategoryForHomePage);

router
  .route("/getproductRelatedDetailsUser")
  .post(uploadImage, user.getproductRelatedDetailsUser);


router.route("/createUserAddress")
  .put(user.createUserAddress);

router.route("/mission-vision")
  .get(user.getVisionMission)

router
  .route("/journalistProfile")
  .get(user.getJournalistProfile);

router.route("/findAllRasi").get(user.findAllRasi);

router.route("/country").get(user.getCountry);
router.route("/states").get(user.state);
router.route("/dist").get(user.dist);
router.route("/city").get(user.city);

router.route("/user-gallery")
  .get(user.getUserGallery);

router.route("/user-product-sub-category")
  .get(user.getUserProductSubCategory)

router.route("/my-profile")
  .get(user.getMyProfile)

  router.route("/blog-by-id")
  .get(user.getBlogListByService);

  router.route("/spirituality-list")
  .get(user.getSpiritualityList);

 router.route("/numerology-result-for-user")
 .get(user.getNumerologyResult);

  
  
  /* .put(uploadImage, user.editMyPassword) */;
//Language List
router.route("/languageLists").get(function (req, res) {
  languageArray = [];
  var data = require("../../helpers/language");
  for (var i = 0; i < data.length; i++) {
    this.languageArray.push({
      id: data[i].lang_id,
      text: data[i].lang_eng_name,
      langKey: data[i].lang_key,
    });
  }
  sendResponse.to_user(
    res,
    200,
    null,
    "language list fetch successfully",
    languageArray
  );
});

router.route("/book-appointment")
  .post(uploadImage, user.addAppointment)


module.exports = router;
