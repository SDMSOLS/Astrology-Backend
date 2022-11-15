let express = require("express");
let router = express.Router();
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
  { name: "uploadTexts", maxCount: 8 },
  { name: "profilePicture", maxCount: 8 },
  { name: "uploadImages", maxCount: 8 },
  { name: "uploadVideos", maxCount: 8 },
]);
// admin services
let admin = require("../../services/admin/admin.service");
router.route("/adminLogin").post(admin.adminLogin);
router.route("/forgotPassword").post(admin.forgotPassword);
router.route("/getOtpTime").get(admin.getOtpTime);
router.route("/verifyOtp").post(admin.verifyOtp);
//RESET PASSWORD
router.route("/resetPassword").post(admin.resetPassword);
router.route("/medicine").get(admin.getMedicine);
router.route("/saveNavBar").post(admin.saveNavBar);
router.route("/navNameWithUrlUpdated").put(admin.navNameWithUrlUpdated);
router
  .route("/addContent")
  .post(auth.authenticateAdmin, uploadImage, admin.addContent)
  .put(auth.authenticateAdmin, uploadImage, admin.updateContent)
  .delete(auth.authenticateAdmin, admin.deleteContent);
router
  .route("/permanetDeleteContent")
  .delete(auth.authenticateAdmin, admin.permanetDeleteContent);
router
  .route("/getDeletedListContent")
  .get(admin.getDeletedListContent)

router
  .route("/product")
  .get(admin.getProduct)
  .post(auth.authenticateAdmin, uploadImage, admin.addProduct)
  .put(auth.authenticateAdmin, uploadImage, admin.updateProduct)
  .delete(auth.authenticateAdmin, admin.deleteProduct);
router
  .route("/seller")
  .get(admin.getSeller)
  .post(auth.authenticateAdmin, uploadImage, admin.addSeller)
/*   .put(auth.authenticateAdmin,uploadImage,admin.updateProduct)
  .delete(auth.authenticateAdmin, admin.deleteProduct) */;

router
  .route("/deleteStoryByIdOnImage")
  .delete(uploadImage, admin.deleteStoryByIdOnImage);

router
  .route("/product-category")
  .get(admin.getProductCategory)
  .post(auth.authenticateAdmin, uploadImage, admin.addProductCategory)
  .put(auth.authenticateAdmin, admin.updateProductCategory)
  .delete(auth.authenticateAdmin, admin.deleteProductCategory);

router
  .route("/plant-rules")
  .post(auth.authenticateAdmin, uploadImage, admin.addPlantRules)
  .get(admin.getPlantRules)
  .put(admin.updatePlantRules)
  .delete(auth.authenticateAdmin, admin.deletePlantRules);
router
  .route("/ayurvedic-category")
  .get(admin.getAyurvedicCategory)
  .post(auth.authenticateAdmin, uploadImage, admin.addAyurvedicCategory)
  .put(auth.authenticateAdmin, admin.updateAyurvedicCategory)
  .delete(auth.authenticateAdmin, admin.deleteAyurvedicCategory);
//router for coupon  of platform
router
  .route("/coupon")
  .post(admin.addCoupon)
  .get(admin.getCoupon)
  .put(admin.updateCoupon);
router
  .route("/about_us")
  .get(admin.getAbout)
  .post(auth.authenticateAdmin, uploadImage, admin.addAbout)
  .put(auth.authenticateAdmin, uploadImage, admin.updateAbout)
  .delete(auth.authenticateAdmin, admin.deleteAbout);

router.route("/country").get(admin.getCountry);
router.route("/states").get(admin.state);
router.route("/city").get(admin.city);
router.route("/getSubcategory").get(admin.getSubcategory);
router
  .route("/sub-product-category")
  .get(admin.getSubProductCategory)
  .post(auth.authenticateAdmin, uploadImage, admin.addSubProductCategory)
  .put(auth.authenticateAdmin, admin.updateSubProductCategory)
  .delete(auth.authenticateAdmin, admin.deleteSubProductCategory);

  router
   .route("/carrier")
   .get(admin.getCarrier)
   .post(uploadImage, admin.addCarrier)
   .put(auth.authenticateAdmin, uploadImage, admin.updateCarrier)
   .delete(auth.authenticateAdmin, uploadImage, admin.deleteCarrier)
module.exports = router;
