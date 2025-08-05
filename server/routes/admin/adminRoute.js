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
  { name: "panDocUpload", maxCount: 8 },
  { name: "bankPassbookUpload", maxCount: 8 },
  { name: "profilePicture", maxCount: 8 },
  { name: "uploadImages", maxCount: 8 },
  { name: "foodImage", maxCount: 1 },
  { name: "restaurantImage", maxCount: 1 },
  { name: "DocUpload", maxCount: 1 },
  { name: "leftHandPicture", maxCount: 1 },
  { name: "rightHandPicture", maxCount: 1 },


]);
// admin services
let admin = require("../../services/admin/admin.service");
let content = require("../../services/admin/staticContent.service");

//router for static content

router
  .route("/staticContent")
  .get(content.getContent)
  .put(content.updateContent);

router
  .route("/content")
  .get(content.content)
  .put(content.updateContent);


router.route("/country").get(admin.getCountry);
router.route("/states").get(admin.state);
router.route("/city").get(admin.city);
router.route("/area").get(admin.area);

router.route("/getFoodType").get(admin.getFoodType);

router.route("/saveProductDetails")
  .post(uploadImage, admin.saveProductDetailsNew);

router.route("/updateItemDetails")
  .put(uploadImage, admin.updateItemDetails);

router.route("/getItemsList")
  .post(uploadImage, admin.getItemsTestingList);

router.route("/getItemsUserList")
  .post(uploadImage, admin.getItemsList);

// router.route("/getItemsList")
//   .post(uploadImage, admin.getItemsListNew);

router.route("/getItemsAvailableList")
  .post(uploadImage, admin.getItemsAvailableList);

router
  .route("/categoryToggleChecked")
  .post(uploadImage, admin.categoryToggleChecked);

router
  .route("/subCategoryToggleChanged")
  .post(uploadImage, admin.subCategoryToggleChanged);

router
  .route("/itemListToggleChanged")
  .post(uploadImage, admin.itemListToggleChanged);

router.route("/itemListNameUpdated")
  .put(uploadImage, admin.itemListNameUpdated);

router.route("/categoryNameUpdated")
  .put(uploadImage, admin.categoryNameUpdated);

router.route("/subCategoryNameUpdated")
  .put(uploadImage, admin.subCategoryNameUpdated);



router.route("/faq")
  .get(admin.getFaq)
  .post(uploadImage, admin.addFaq)
  .put(admin.updateFaq);

router.route("/findFaq").get(admin.findFaq);

//DELETE FAQ
router.route("/faq/:id").delete(
  // verifyAdmin.authenticateAdmin, 
  admin.deleteFaq);

router
  .route("/getProductList")
  .post(uploadImage, admin.getProductList);

router
  .route("/getItemListInCategoryId")
  .get(uploadImage, admin.getItemListInCategoryId);

router.route("/restaurantLogin").post(admin.restaurantLogin);

router.route("/getResturantProfile")
  .get(admin.getResturantProfile);

router.route("/getFSSAIDetails")
  .get(admin.getFSSAIDetails);

router.route("/getOwnerAndLocationDetails")
  .get(admin.getOwnerAndLocationDetails);


router.route("/getGSTPANDetails")
  .get(admin.getGSTPANDetails);

router.route("/getBankDetails")
  .get(admin.getBankDetails);



router.route("/Recipes")
  .get(uploadImage, admin.getRecipesDetails)
  .post(uploadImage, admin.addRecipes)
  .put(admin.updateRecipes);

router.route("/Recipes/:id").delete(
  // verifyAdmin.authenticateAdmin, 
  admin.deleteRecipes);

router.route("/coupon")
  .post(uploadImage, admin.addCoupon);

router.route("/forgotPassword")
  .post(uploadImage, admin.forgotPassword);
router.route("/getOtpTime").get(admin.getOtpTime);
router.route("/verifyOtp").post(admin.verifyOtp);
router.route("/resetPassword").post(admin.resetPassword);


router.route("/findRecipes").get(admin.findRecipes);

router.route("/FoodRule")
  .post(uploadImage, admin.addFoodRule);

router.route("/createRestaurantDetails")
  .post(uploadImage, admin.createRestaurantDetails);

router.route("/resturantUpdateProfile")
  .put(uploadImage, admin.resturantUpdateProfile);



router
  .route("/getSubCategoryList")
  .get(uploadImage, admin.getSubCategoryList);

router
  .route("/getItemCategoryList")
  .get(uploadImage, admin.getItemCategoryList);

router.route("/blogs")
  .get(uploadImage, admin.getblogs)
  .post(uploadImage, admin.addblogs)
  .put(uploadImage, admin.updateblogs);

  router.route("/gemological-and-rudraksha")
  .get(uploadImage, admin.getgemologicalAndRudraksha)
  .post(uploadImage, admin.addgemologicalAndRudraksha)
  .put(uploadImage, admin.editgemologicalAndRudraksha);

  router.route("/gemological-and-rudraksha/:id").delete(
    // verifyAdmin.authenticateAdmin, 
    admin.deletegemologicalAndRudraksha);
  

router.route("/findblogs").get(admin.findblogs);

router.route("/blogs/:id").delete(
  // verifyAdmin.authenticateAdmin, 
  admin.deleteblogs);

router.route("/auditRestaurant")
  .post(uploadImage, admin.auditRestaurant)


router.route("/newRestaurantList").get(admin.newRestaurantList);

router.route("/getOrderList").get(admin.getOrderList);

router.route("/getPastOrder").get(admin.getPastOrder);

router.route("/updateStatus")
  .post(uploadImage, admin.updateStatus)

router.route("/restaurantDetailsUpdate")
  .put(uploadImage,admin.restaurantDetailsUpdate);

  router.route("/fssaiDetailsUpdate")
  .put(uploadImage,admin.fssaiDetailsUpdate);
  
  router.route("/ownerAndLocationDetailsUpdate")
  .put(uploadImage,admin.ownerAndLocationDetailsUpdate);
  

  router.route("/GSTINPANDetailsUpdate")
  .put(uploadImage,admin.GSTINPANDetailsUpdate);

  router.route("/bankDetailsUpdate")
  .put(uploadImage,admin.bankDetailsUpdate);
  
  router.route("/newRiderList").get(admin.newRiderList);

  router.route("/auditRider")
  .post(uploadImage, admin.auditRider);

  router.route("/assignOrderToRider")
  .put(uploadImage,admin.assignOrderToRider);
  
  router
  .route("/getRiderDetailsById")
  .get(uploadImage, admin.getRiderDetailsById)

  router.route("/download-past-order-record").get(admin.downLoadPastOrderRecord);

  router.route("/getRestaurantEarning").get(admin.getRestaurantEarning);



  router.route("/serviceFee")
  .get(admin.getServiceFee)
  .post(uploadImage, admin.addServiceFee)
  .put(admin.updateServiceFee);

  router.route("/findServiceFee").get(admin.findServiceFee);


  router.route("/category")
   .get(admin.getCategory)
  .post(uploadImage, admin.addCategory);
  // .put(uploadImage, user.updateCategory);

router.route("/vastu-sastra-category")
   .get(admin.getVastuSastraCategory)
  .post(uploadImage, admin.addVastuSastraCategory);
  // .put(uploadImage, user.updateCategory);


  router.route("/sub-category")
  .get(admin.getSubCategory)
  .post(uploadImage, admin.addSubCategory);
  // .put(uploadImage, admin.updateSubCategory);

  router
  .route("/getItemDetails")
  .post(uploadImage, admin.getItemDetails);

  router
  .route("/changePassword")
  .post(uploadImage, admin.changePassword);
 
  router.route("/getRestaurantApproveList").get(admin.getRestaurantApproveList);

  router
  .route("/getItemListForPerticularRestaurant")
  .post(uploadImage, admin.getItemListForPerticularRestaurant);

  router.route("/getSameLocationOrderFind")
  .post(uploadImage, admin.getSameLocationOrderFind);
  
  router.route("/newBulkFoodList").get(admin.newBulkFoodList);


  router.route("/advanceBookingUpdate")
  .put(uploadImage, admin.advanceBookingUpdate);

  router.route("/all-Order-History")
  .post(uploadImage, admin.allOrderHistoryForDashBoard);

  router.route("/all-restaurant-history")
  .post(uploadImage, admin.restaurantDetailsForDashBoard);

  router.route("/all-rider-history")
  .post(uploadImage, admin.riderDetailsForDashBoard);

  router.route("/couponApplicationRule")
  .get(admin.getCouponApplicationList)
  .post(uploadImage, admin.couponApplicationRule);

  router.route("/couponValidation")
  .get(admin.getCouponValidationList)
    .post(uploadImage, admin.couponValidation);

    router
  .route("/getCouponValidationDetails")
  .get(uploadImage, admin.getCouponValidationDetails)
  .put(uploadImage, admin.updateCouponValidation);
  
  router
  .route("/getCouponApplicationDetails")
  .get(uploadImage, admin.getCouponApplicationDetails)
  .put(uploadImage, admin.updateCouponApplication);

  router.route("/couponCode")
  .get(uploadImage, admin.getcouponCodeIdList)
  .post(uploadImage, admin.addCouponCode);

  
  router.route("/addcouponGroup")
  .post(uploadImage, admin.addcouponGroup)
  

  router.route("/sendEmail")
  .post(uploadImage, admin.sendEmail)

  router.route("/deliveryZone")
  .get(uploadImage, admin.getAlldeliveryZone)
  .post(uploadImage, admin.deliveryZone)
  .put(uploadImage, admin.updateDeliveryZone);

  router.route("/kmlToPolygons")
  .post(uploadImage, admin.kmlToPolygons);

  
  router.route("/VisionMission")
  .get(admin.getVisionMission)
  .post(uploadImage, admin.addVisionMission)
  .put(uploadImage, admin.updateVisionMission);
  
  router.route("/getContactUsList")
  .get(uploadImage, admin.getContactUsList);

  router.route("/e-book")
  .get(uploadImage, admin.getEBook)
  .post(uploadImage, admin.addEBook)
   .put(uploadImage, admin.updateEBook);


   router.route("/Nakhyatra")
  .get(admin.getNakhyatra)
  .post(uploadImage, admin.addNakhyatra)
  .put(uploadImage, admin.updateNakhyatra);


  router.route("/rasi")
   .get(uploadImage, admin.getRasi)
  .post(uploadImage, admin.addRasi)
  .put(uploadImage, admin.updateRasi);

  router.route("/findRasi").get(admin.findRasi);

  router.route("/getAppointment")
  .get(uploadImage, admin.getAppointment)
  
 router.route("/book-appointment")
  .put(uploadImage, admin.updateAppointment)
  
  router.route("/gallery")
  .get(admin.getGallery)
  .post(uploadImage, admin.addGallery)
  .put(uploadImage, admin.updateGallery);
  

  router.route("/consultantService")
 .get(admin.getConsultantService)
 .post(uploadImage, admin.addConsultantService)
 .put(uploadImage, admin.updateConsultantService);

 router.route("/showNumberlogyResult")
 .post(uploadImage, admin.showNumberlogyResult);

  router.route("/vehicleNumerologyResult")
 .post(uploadImage, admin.vehicleNumerologyResult);

 router.route("/aboutOfGlory")
 .get(admin.getAboutOfGlory)
 .post(uploadImage, admin.addAboutOfGlory)
 .put(uploadImage, admin.updateAboutOfGlory);
 
 router.route("/worshipping")
 .get(admin.getWorshipping)
 .post(uploadImage, admin.addWorshipping)
 .put(uploadImage, admin.updateWorshipping);

 router.route("/oneStopDestination")
 .get(admin.getOneStopDestination)
 .post(uploadImage, admin.addOneStopDestination)
 .put(uploadImage, admin.updateOneStopDestination);

 router.route("/webnair")
 .get(admin.getWebnair)
 .post(uploadImage, admin.addWebnair)
 .put(uploadImage, admin.updateWebnair);

 router.route("/meditatingThoughts")
 .get(admin.getMeditatingThoughts)
 .post(uploadImage, admin.addMeditatingThoughts)
 .put(uploadImage, admin.updateMeditatingThoughtsr);



 router.route("/spirituality")
 .get(admin.getSpirituality)
 .post(uploadImage, admin.addSpirituality)
 .put(uploadImage, admin.updateSpirituality);

 router.route("/vastuShastraEntry")
 .get(admin.getVastuShastraEntry)
 .post(uploadImage, admin.addVastuShastraEntry)
 .put(uploadImage, admin.updateVastuShastraEntry);

 router.route("/summary-chart-of-numbers")
 .get(admin.getSummaryChartOfNumbers)
 .post(uploadImage, admin.addSummaryChartOfNumbers)
 .put(uploadImage, admin.editSummaryChartOfNumbers);


 router.route("/summary-chart-of-months")
 .get(admin.getSummaryChartOfMonths)
 .post(uploadImage, admin.addSummaryChartOfMonths)
 .put(uploadImage, admin.editSummaryChartOfMonths);


   router.route("/palmistry-sign")
  .get(admin.getPalmistrySign)
  .post(uploadImage, admin.addPalmistrySign)
  .put(uploadImage, admin.updatePalmistrySign);

  router.route("/homePageSlider")
  .get(admin.getHomePageSlider)
  .post(uploadImage, admin.addHomePageSlider)
  .put(uploadImage, admin.updateHomePageSlider);

  router.route("/annuallyPlanetaryEphemeris")
  .get(admin.getAnnuallyPlanetaryEphemeris)
  .post(uploadImage, admin.addAnnuallyPlanetaryEphemeris)
  .put(uploadImage, admin.updateAnnuallyPlanetaryEphemeris);

  router.route("/myMottoMyCode")
  .get(admin.getMyMottoMyCode)
  .post(uploadImage, admin.addMyMottoMyCode)
  .put(uploadImage, admin.updateMyMottoMyCode);

  router.route("/auspiciousHints")
  .get(admin.getAuspiciousHints)
  .post(uploadImage, admin.addAuspiciousHints)
  .put(uploadImage, admin.updateAuspiciousHints);

  router.route("/palmistryResults")
  .get(admin.getPalmistryResults)
  .post(uploadImage, admin.addPalmistryResults)
  .put(uploadImage, admin.updatePalmistryResults);
 
module.exports = router;
