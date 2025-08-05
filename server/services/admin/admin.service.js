const db = require("../../dbConnection/dao");
const sendResponse = require("../../helpers/responseHandler");
const encryptDecrypt = require("../../helpers/cryptoPassword");
const generateToken = require("../../helpers/generateAuthToken");
let mongoose = require("mongoose");
const COUNTRIES = require("../../helpers/country");
const STATES = require("../../helpers/state");
const CITY = require("../../helpers/city");
const AREA = require("../../helpers/area");
const CsvParser = require('json2csv').Parser;
var commonItem = require("./commonItem");
var loadDashItemFilter = require('lodash');
var nodemailer = require("nodemailer");
var random = require("random-number-generator");
var generator = require("generate-password");
var fs = require("fs");
const xml2js = require('xml2js');
const parser = new xml2js.Parser();


module.exports = {
  getFoodType: async (req, res) => {
    try {
      var foodTypeList = await db.foodType.find({});
      foodArray = [];
      for (var i = 0; i < foodTypeList.length; i++) {
        foodArray.push({
          id: foodTypeList[i].name,
          text: foodTypeList[i].name,

        });
      }
      var result = foodArray;

      if (result != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          result
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", result);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  changePassword: async (req, res) => {
    try {
      var oldPassword = await db.restaurant.findOne({ _id: req.body.restaurantId, password: req.body.oldPassword })

      if (oldPassword) {
        await db.restaurant.findOneAndUpdate(
          {
            _id: req.body.restaurantId,
          },
          {
            $set: {
              password: req.body.newPassword,
            },
          }
        );
        sendResponse.to_user(
          res,
          200,
          null,
          "Password Changed",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          400,
          null,
          "Password does  not match with old password",
          null
        );
        return;
      }

    } catch (e) {
      // console.log(e)
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addCategory: async (req, res) => {
    try {
      var data = {
        title: req.body.title,
      };
      var success = await db.category(data);
      await success.save();

      if (success) {
        var itemCategoriesData = {
          categoryId: success._id,//categoryDataSuccess._id,
        }
        var itemCategoriesSuccess = await db.itemCategories(itemCategoriesData);
        await itemCategoriesSuccess.save();
      }

      if (itemCategoriesSuccess) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Added",
          itemCategoriesSuccess
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addSubCategory: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }

      var data = {
        title: req.body.title,
        image: filePath
      };
      let success = await db.subCategory(data);
      await success.save();

      if (success) {
        var itemCategoriesData = {
          categoryId: req.body.categoryId,//categoryDataSuccess._id,
          // subCategoryId: success._id,
        }
        const updated = {
          categoryId: req.body.categoryId,//categoryDataSuccess._id,
          subCategoryId: success._id,
        };
        var findSubCategoryExitOrNot = await db.itemCategories.findOne(itemCategoriesData)
        if (findSubCategoryExitOrNot) {
          if (findSubCategoryExitOrNot.subCategoryId) {
            var itemCategoriesSuccess = await db.itemCategories(updated);
            await itemCategoriesSuccess.save();
          } else {
            var itemCategoriesSuccess = await db.itemCategories.findOneAndUpdate(itemCategoriesData, updated);
          }
        } else {
          var itemCategoriesSuccess = await db.itemCategories(updated);
          await itemCategoriesSuccess.save();
        }


      }
      if (itemCategoriesSuccess) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Added",
          itemCategoriesSuccess
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getVastuSastraCategory: async (req, res) => {
    try {
      var getCategory = await db.vastuSastraCategory.find({});
      if (getCategory) {
        sendResponse.to_user(res, 200, null, "get successfully", getCategory);
      } else {
        sendResponse.to_user(res, 404, "not found", " No List Found", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addVastuSastraCategory: async (req, res) => {
    try {
      var data = {
        title: req.body.title,
      };
      var success = await db.vastuSastraCategory(data);
      await success.save();



      if (success) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Added",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },

  getResturantProfile: async (req, res) => {
    try {
      var restaurantData = await db.restaurant.findById({ _id: req.query.restaurantId })
      var ownerData = await db.ownerData.findOne({ restaurants: req.query.restaurantId })
      var restaurantDetailsData = {
        restaurantDetails: restaurantData._doc,
        ownerDataDetails: ownerData
      }

      if (restaurantDetailsData != "") {
        sendResponse.to_user(res, 200, null, "Successfully", restaurantDetailsData);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getFSSAIDetails: async (req, res) => {
    try {
      var fssaiDetailsData = await db.fssaiDetails.findOne({ restaurantId: req.query.restaurantId })
      if (fssaiDetailsData != "") {
        sendResponse.to_user(res, 200, null, "Successfully", fssaiDetailsData._doc);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getOwnerAndLocationDetails: async (req, res) => {
    try {
      var ownerData = await db.ownerData.findOne({ restaurants: req.query.restaurantId }).populate({
        path: "restaurants",
        select: [
          "closeTime",
          "openTime",
          "location",
          "address",
          "state",
          "postalCode"

        ],
      });
      if (ownerData) {
        var locationLatLongValue = await db.point.findById({ _id: ownerData.restaurants.location })
      }

      var ownerDetailsData = {
        ownerData: ownerData,
        locationDetails: locationLatLongValue
      }

      if (ownerData != "") {
        sendResponse.to_user(res, 200, null, "Successfully", ownerDetailsData);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getGSTPANDetails: async (req, res) => {
    try {
      var gstPanData = await db.gstPanDetails.findOne({ ownerId: req.query.ownerId }).populate({
        path: "fileInfo",
        select: [
          "fileType",
          "fileName",
          "filePath",
        ],
      });
      if (gstPanData != "") {
        sendResponse.to_user(res, 200, null, "Successfully", gstPanData._doc);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getBankDetails: async (req, res) => {
    try {
      var getBankData = await db.bankDetails.findOne({ restaurantId: req.query.restaurantId }).populate({
        path: "fileInfo",
        select: [
          "fileType",
          "fileName",
          "filePath",
        ],
      });
      if (getBankData != "") {
        sendResponse.to_user(res, 200, null, "Successfully", getBankData._doc);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  resturantUpdateProfile: async (req, res) => {
    try {
      var restaurantImage = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["restaurantImage"]) {
        imageArray["restaurantImage"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            restaurantImage.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var openTime = req.body.openTime.slice(0, 2)
      var closeTime = req.body.closeTime.slice(0, 2)

      if (openTime > 12) {
        var hourTime = openTime - 12//12 hour format
        var finalOpenTime = req.body.openTime + ' ' + 'PM';

      } else {
        var finalOpenTime = req.body.openTime + ' ' + 'AM';
      }
      if (closeTime > 12) {
        var hourTime = closeTime - 12//12 hour format
        var finalCloseTime = req.body.closeTime + ' ' + 'PM';
      } else {
        var finalCloseTime = req.body.closeTime + ' ' + 'AM';
      }

      const filter = { _id: req.body.restaurantId };
      const update = {
        image: filePath,
        name: req.body.restaurantName,
        username: req.body.restauranEmailId,
        openTime: finalOpenTime,
        closeTime: finalCloseTime,
        description: req.body.description,
        password: req.body.password,
      };
      var success = await db.restaurant.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "profile not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Profile updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  restaurantLogin: async (req, res) => {
    try {
      let filter = {
        username: req.body.emailId,
        password: req.body.password,
        // status: 1//encryptDecrypt.encrypt(req.body.password),
      };
      var options = {
        // populate: [
        //   {
        //     path: "role",
        //     select: [
        //       "role",
        //       "roleName",
        //       "roleNote",
        //       "previledge",
        //     ],
        //   },
        // ],
        lean: true,
        page: parseInt(req.query.page) || 1,
        limit: 20,
        sort: { createdAt: -1 },
      };
      var restaurantData = await db.restaurant.paginate(filter, options);


      if (restaurantData.docs.length > 0/* campaignerUserId */) {
        authToken = generateToken.authToken({
          _id: restaurantData.docs[0]._id,
        });
        sendResponse.to_user(res, 200, null, "Login successfully!!", {
          userToken: authToken,
          restaurantData: {
            userName: restaurantData.docs[0].name,
            userId: restaurantData.docs[0]._id,
            emailId: restaurantData.docs[0].username,
            image: restaurantData.docs[0].image,
            status: restaurantData.docs[0].status,
            isActive: restaurantData.docs[0].isActive,
            // profilePic: userData.profilePic,
          },
        });
      } else {
        sendResponse.to_user(
          res,
          400,
          null,
          "Email ID or Password Incorrect",
          null
        );
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getCountry: async (req, res) => {
    try {
      countryArray = [];
      var data = require("../../helpers/country");
      for (var i = 0; i < data.length; i++) {
        countryArray.push({
          id: data[i].id,
          text: data[i].name,
          sortName: data[i].sortname,
          currencyName: data[i].currencyName,
          currencySymbol: data[i].currency_symbol,
          symbol: data[i].symbol,
          currencyCode: data[i].currencyCode,
          lat: data[i].latitude,
          lng: data[i].longitude
        });
      }
      var result = countryArray;
      sendResponse.to_user(
        res,
        200,
        null,
        "Country list fetch successfully",
        result
      );
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  state: async (req, res) => {
    try {
      var countryId = req.query.countryId;
      finalArray = [];
      const filteredStates = STATES.filter((state) => {
        return state.country_id === countryId;
      });
      var countries = require("../../helpers/country");
      var index = countries.findIndex((country) =>
        countryId === country.id
      );
      if (filteredStates.length > 0) {
        for (var i = 0; i < filteredStates.length; i++) {
          finalArray.push({
            id: filteredStates[i].id,
            text: filteredStates[i].name,
            sortName: filteredStates[i].state_code,
            lat: filteredStates[i].latitude,
            lng: filteredStates[i].longitude,
          });
        }
      } else {
        const filteredStates = COUNTRIES.filter((country) => {
          return country.id === countryId;
        });
        for (var i = 0; i < filteredStates.length; i++) {
          finalArray.push({
            id: filteredStates[i].id,
            text: filteredStates[i].name,
          });
        }

      }
      sendResponse.to_user(res, 200, null, "State list found", finalArray);
    } catch (e) {
      console.log("err====", e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  city: async (req, res) => {
    try {
      var stateId = req.query.stateId;
      finalArray = [];
      var filteredCity = CITY.filter((city) => {
        return city.state_id === stateId;
      });
      if (filteredCity.length > 0) {
        for (var i = 0; i < filteredCity.length; i++) {
          finalArray.push({
            id: filteredCity[i].id,
            text: filteredCity[i].name,
            lat: filteredCity[i].latitude,
            lng: filteredCity[i].longitude,
          });
        }
      } else {
        var filteredCity = STATES.filter((state) => {
          return state.id === stateId;
        });
        for (var i = 0; i < filteredCity.length; i++) {
          finalArray.push({
            id: filteredCity[i].id,
            text: filteredCity[i].name,
            lat: filteredCity[i].latitude,
            lng: filteredCity[i].longitude,
          });
        }

      }
      sendResponse.to_user(res, 200, null, "City list found", finalArray);
    } catch (e) {
      console.log("err====", e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  area: async (req, res) => {
    try {
      var cityId = req.query.cityId;
      finalArray = [];
      var filteredCity = AREA.filter((area) => {
        return area.city_id === cityId;
      });
      if (filteredCity.length > 0) {
        for (var i = 0; i < filteredCity.length; i++) {
          finalArray.push({
            id: filteredCity[i].id,
            text: filteredCity[i].name,
            lat: filteredCity[i].latitude,
            lng: filteredCity[i].longitude,
          });
        }
      } else {
        var filteredArea = CITY.filter((city) => {
          return city.id === cityId;
        });
        for (var i = 0; i < filteredArea.length; i++) {
          finalArray.push({
            id: filteredArea[i].id,
            text: filteredArea[i].name,
            lat: filteredArea[i].latitude,
            lng: filteredArea[i].longitude,
          });
        }

      }
      sendResponse.to_user(res, 200, null, "City list found", finalArray);
    } catch (e) {
      console.log("err====", e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getAddonGroupData: async (req, res) => {
    try {
      var filter = {
        isAvailable: true
      };
      var obj = await db.orderOption.find(filter);
      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          obj
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getAddonData: async (req, res) => {
    try {

      var obj = await db.orderOption.find({});
      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          obj
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },

  saveProductDetailsNew: async (req, res) => {
    try {
      var itemDetailsData = JSON.parse(req.body.itemDetailsData)
      var allItemRelatedId = JSON.parse(req.body.allItemRelatedId)
      // var createVariantGroupData = JSON.parse(req.body.createVariantGroupData)

      var i = 0;
      var foodImage = [];
      var imageArray = req.files;

      if (imageArray["foodImage"]) {
        imageArray["foodImage"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            foodImage.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }


      var ItemDetailsData = {
        title: itemDetailsData.itemName,
        description: itemDetailsData.itemDescription,
        image: foodImage[0].Image,
        price: itemDetailsData.price ? itemDetailsData.price : 0,
        isActive: itemDetailsData.isActive,
      }
      var itemDataSuccess = await db.item(ItemDetailsData);
      await itemDataSuccess.save();

      if (itemDataSuccess) {
        var itemCategoriesData = {
          categoryId: allItemRelatedId.categoryId,//categoryDataSuccess._id,
          subCategoryId: allItemRelatedId.subCategoryId
          // subCategoryId: success._id,
        }
        var itemCategoriesUpdateData = {
          itemId: itemDataSuccess._id,
          categoryId: allItemRelatedId.categoryId,//categoryDataSuccess._id,
          subCategoryId: allItemRelatedId.subCategoryId//subCategoryDataSuccess._id,

        }

        var findItemExitOrNot = await db.itemCategories.findOne(itemCategoriesData)

        if (findItemExitOrNot.itemId) {
          var itemSuccess = await db.itemCategories(itemCategoriesUpdateData);
          await itemSuccess.save();
        } else {
          var itemSuccess = await db.itemCategories.findOneAndUpdate(itemCategoriesData, itemCategoriesUpdateData);
        }

      }

      if (itemSuccess) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          itemSuccess
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", contactUs);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  saveItemDetails: async (req, res) => {
    try {
      var categoryDetailsData = JSON.parse(req.body.categoryDetailsData);
      var subCategoryDetailsData = JSON.parse(req.body.subCategoryDetailsData)
      var itemListDetailsData = JSON.parse(req.body.itemListDetailsData)
      var itemDetailsData = JSON.parse(req.body.itemDetailsData)
      var allItemRelatedId = JSON.parse(req.body.allItemRelatedId)
      // var createVariantGroupData = JSON.parse(req.body.createVariantGroupData)
      var thaliFood;
      if (itemDetailsData.thaliFood == 'Yes') {
        thaliFood = true;
      } else {
        thaliFood = false;
      }

      var i = 0;
      var foodImage = [];
      var imageArray = req.files;

      if (imageArray["foodImage"]) {
        imageArray["foodImage"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            foodImage.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var newItemAddedOnly = 0
      var newSubCategoryAddedOnly = 0
      if ((subCategoryDetailsData == '' || subCategoryDetailsData == 'null' || subCategoryDetailsData == '{}' || subCategoryDetailsData == null) && (categoryDetailsData == '' || categoryDetailsData == 'null' || categoryDetailsData == '{}' || categoryDetailsData == null)) {

        var itemCategoryFind = await db.itemCategories.findOne({ subCategoryId: allItemRelatedId.subCategoryId })
        var subCategoryId = itemCategoryFind.subCategoryId;
        newItemAddedOnly = 1
      } else if ((categoryDetailsData == '' || categoryDetailsData == 'null' || categoryDetailsData == '{}' || categoryDetailsData == null) && (subCategoryDetailsData != '' || subCategoryDetailsData != 'null' || subCategoryDetailsData != '{}' || subCategoryDetailsData != null)) {
        var itemCategoryFind = await db.itemCategories.findOne({ subCategoryId: allItemRelatedId.subCategoryId })
        var categoryId = itemCategoryFind.categoryId;
        newSubCategoryAddedOnly = 1
      } else {
        var categoryData = {
          title: categoryDetailsData.title,//beneficiaryDetails.profilePicture,
          isActive: true,
        }
        var categoryDataSuccess = await db.category(categoryData);
        await categoryDataSuccess.save();
        var categoryId = categoryDataSuccess._id;
        if (categoryDataSuccess) {
          var subCategoryData = {
            title: subCategoryDetailsData.title,//beneficiaryDetails.profilePicture,
            isActive: true,
          }
          var subCategoryDataSuccess = await db.subCategory(subCategoryData);
          await subCategoryDataSuccess.save();
          var subCategoryId = subCategoryDataSuccess._id;
        }
      }
      if (newSubCategoryAddedOnly == 1) {
        var subCategoryData = {
          title: subCategoryDetailsData.title,//beneficiaryDetails.profilePicture,
          isActive: true,
        }
        var subCategoryDataSuccess = await db.subCategory(subCategoryData);
        await subCategoryDataSuccess.save();
        var subCategoryId = subCategoryDataSuccess._id;
      }



      if (newItemAddedOnly == 1 || newSubCategoryAddedOnly == 1) {
        //   var createVariantGroupData = {
        //     title: createVariantGroupData.title,//beneficiaryDetails.profilePicture,
        //     price: createVariantGroupData.additionalPrice,
        //   }
        //   var createVariantGroupDataSuccess = await db.variation(createVariantGroupData);
        //   await createVariantGroupDataSuccess.save();
        // }
        // if (createVariantGroupDataSuccess) {
        var ItemDetailsData = {
          title: itemListDetailsData.title,
          item: itemDetailsData.food,
          description: itemDetailsData.itemDescription,
          image: foodImage[0].Image,
          price: itemDetailsData.price ? itemDetailsData.price : 0,
          discountPercentage: itemDetailsData.discountPercentage,
          preparationTime: itemDetailsData.preparationTime,
          typeOfFood: itemDetailsData.typeOfFood,
          thaliFood: thaliFood,
          // packaging: itemDetailsData.packaging ? itemDetailsData.packaging : 0,
          isActive: true,
          restaurantId: req.body.restaurantId,//'64f30312468856e952ab7376',
          // variation: createVariantGroupDataSuccess._id
        }
        var itemDataSuccess = await db.item(ItemDetailsData);
        await itemDataSuccess.save();
      } else {
        var ItemDetailsData = {
          title: itemListDetailsData.title,
          item: itemDetailsData.food,
          description: itemDetailsData.itemDescription,
          image: foodImage[0].Image,
          price: itemDetailsData.price ? itemDetailsData.price : 0,
          discountPercentage: itemDetailsData.discountPercentage,
          preparationTime: itemDetailsData.preparationTime,
          typeOfFood: itemDetailsData.typeOfFood,
          thaliFood: thaliFood,
          // packaging: itemDetailsData.packaging ? itemDetailsData.packaging : 0,
          isActive: true,
          restaurantId: req.body.restaurantId,//'64f30312468856e952ab7376',
          // variation: createVariantGroupDataSuccess._id
        }
        var itemDataSuccess = await db.item(ItemDetailsData);
        await itemDataSuccess.save();
      }
      if (itemDataSuccess) {
        var itemCategoriesData = {
          itemId: itemDataSuccess._id,
          categoryId: categoryId,//categoryDataSuccess._id,
          subCategoryId: subCategoryId//subCategoryDataSuccess._id,

        }
        var itemCategoriesSuccess = await db.itemCategories(itemCategoriesData);
        await itemCategoriesSuccess.save();
      }

      if (itemCategoriesSuccess) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          itemCategoriesSuccess
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", contactUs);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateItemDetails: async (req, res) => {
    try {
      var foodImage = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;


      if (imageArray["foodImage"]) {
        imageArray["foodImage"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            foodImage.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }


      const filter = { _id: req.body.itemId };
      const update = {
        title: req.body.title,
        price: req.body.price,
        description: req.body.itemDescription,
        image: filePath,
        isActive: req.body.isActive,
      };
      var success = await db.item.findByIdAndUpdate(filter, update, {
        new: true,
      });

      var itemCategoriesUpdateData = {
        categoryId: req.body.categoryId,//categoryDataSuccess._id,
        subCategoryId: req.body.subCategoryId//subCategoryDataSuccess._id,
      }
      var itemCategorySuccess = await db.itemCategories.findOneAndUpdate({ itemId: req.body.itemId }, itemCategoriesUpdateData);



      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Item not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Item updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getItemsListNew: async (req, res) => {
    try {
      var filter = {
        $or: [
          {
            isActive: true,
          },
          {
            status: false,
          },
        ],
        isActive: true,
      };
      var options = {
        populate: [
          {
            path: "categoryId",
            select: [
              "title",
              "index",
              "isActive",
            ],
          },
          {
            path: "subCategoryId",
            select: [
              "title",
              "index",
              "isActive",
            ],
          },
          {
            path: "itemId",
            select: [
              "title",
              "description",
              "image",
              "index",
              "isActive",
            ],
          },
        ],
        lean: true,
        page: parseInt(req.query.page) || 1,
        limit: 20,
        sort: { createdAt: -1 },
      };
      var obj = await db.itemCategories.paginate(filter, options);
      if (obj.docs != "") {
        var findFromDBList = obj.docs;
        var categoryWithSubCategoryListData = [];
        var itemListData = [];
        var finalList = [];
        findFromDBList.forEach(list => {
          for (var i = 0; i < categoryWithSubCategoryListData.length; i++) {
            if (categoryWithSubCategoryListData._id != list.categoryId._id) {
              categoryWithSubCategoryListData.push({
                _id: list.categoryId._id,
                title: list.categoryId.title,
                subCategoryList: [
                  {
                    _id: list.subCategoryId._id,
                    title: list.subCategoryId.title,
                    expandable: false,
                    level: 1,
                  },
                  {
                    title: 'add new sub-category',
                    expandable: false,
                    level: 1,
                    isButton: true
                  }
                ],
                expandable: true,
                level: 0,
              })
            }
          }

          itemListData.push({
            _id: list.itemId._id,
            subCategoryId: list.subCategoryId._id,
            title: list.itemId.title,
            expandable: false,
            level: 1,
          })
        });
        finalList.push(categoryWithSubCategoryListData, itemListData)

        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          finalList
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", finalList);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getItemsList: async (req, res) => {
    try {
      const option = { userId: req.body.userId };
      var favourite = await db.favourite.find(option);

      var filter = {
        // "itemId.restaurantId": mongoose.Types.ObjectId(req.body.restaurantId),
        isActive: true,
      };
      var options = {
        populate: [
          {
            path: "categoryId",
            select: [
              "title",
              "index",
              "isActive",
            ],
          },
          {
            path: "subCategoryId",
            select: [
              "title",
              "index",
              "isActive",
            ],
          },
          {
            path: "itemId",
            select: [
              "title",
              "description",
              "image",
              "index",
              "isActive",
              "price",
              "restaurantId",
              "totalAveargeReview",
              "thaliFood",
              "preparationTime"
            ],
          },
        ],
        lean: true,
        page: parseInt(req.query.page) || 1,
        limit: 20,
        sort: { createdAt: -1 },
      };
      var obj = await db.itemCategories.paginate(filter, options);
      if (obj.docs != "") {
        var findFromDBList = obj.docs;
        var categoryWithSubCategoryListData = [];
        var itemListData = [];
        var finalList = [];
        // findFromDBList.forEach(list => {
        for (var i = 0; i < findFromDBList.length; i++) {
          var categoryFilter = loadDashItemFilter.filter(categoryWithSubCategoryListData, x => x._id === findFromDBList[i].categoryId._id);
          var subCategoryFilter = loadDashItemFilter.filter(categoryWithSubCategoryListData, x => x._id === findFromDBList[i].subCategoryId._id);
          var restaurantName = await db.restaurant.findById({ _id: findFromDBList[i].itemId.restaurantId });
          if (restaurantName) {
            categoryWithSubCategoryListData.push(
              {
                _id: findFromDBList[i].categoryId._id,
                title: findFromDBList[i].categoryId.title,
                expandable: true,
                level: 0,
              },
              {
                _id: findFromDBList[i].subCategoryId._id,
                title: findFromDBList[i].subCategoryId.title,
                expandable: false,
                level: 1,
              },
              {
                title: 'add new sub-category',
                expandable: false,
                level: 1,
                isButton: true
              })

            itemListData.push({
              _id: findFromDBList[i].itemId._id,
              subCategoryId: findFromDBList[i].subCategoryId._id,
              title: findFromDBList[i].itemId.title,
              description: findFromDBList[i].itemId.description,
              price: findFromDBList[i].itemId.price,
              image: findFromDBList[i].itemId.image,
              restaurantName: restaurantName.name,
              totalAveargeReview: findFromDBList[i].itemId.totalAveargeReview,
              expandable: false,
              level: 1,
            })
          }

        }
        for await (const file of itemListData) {



          for (fav of favourite) {
            if (fav["itemId"].toString() == file["_id"].toString()) {
              file["favouriteStatus"] = 1;
            }
            // else{
            //   file["favouriteStatus"] = 0;

            // }
          }

        }
        // if (categoryFilter.length>0 && subCategoryFilter.length==0) {
        //   categoryWithSubCategoryListData.push(
        //     {
        //       _id: list.subCategoryId._id,
        //       title: list.subCategoryId.title,
        //       expandable: false,
        //       level: 1,
        //     },
        //     {
        //       title: 'add new sub-category',
        //       expandable: false,
        //       level: 1,
        //       isButton: true
        //     })
        // } else if (subCategoryFilter.length>0) {
        //   categoryWithSubCategoryListData.push(
        //     {
        //       title: 'add new sub-category',
        //       expandable: false,
        //       level: 1,
        //       isButton: true
        //     })
        // }
        // else if(categoryFilter.length==0 && subCategoryFilter.length==0){
        //   categoryWithSubCategoryListData.push({
        //     _id: list.categoryId._id,
        //     title: list.categoryId.title,
        //     expandable: true,
        //     level: 0,
        //   },
        //   {
        //     _id: list.subCategoryId._id,
        //     title: list.subCategoryId.title,
        //     expandable: false,
        //     level: 1,
        //   })
        // }


        // });

        //   for(var i=0;i<categoryWithSubCategoryListData.length;i++){
        //     if(categoryWithSubCategoryListData[i]._id==list.categoryId._id){
        //       categoryWithSubCategoryListData.splice(i, 0); 

        //   }
        // }
        categoryWithSubCategoryListData.push(
          {
            title: 'add new sub-category',
            expandable: false,
            level: 1,
            isButton: true
          })
        finalList.push(categoryWithSubCategoryListData, itemListData)

        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          finalList
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", finalList);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getItemsAvailableList: async (req, res) => {
    try {
      var filter = {
        "restaurantId": req.body.restaurantId,
      };
      var getItemFind = await db.item.find(filter);
      var categoryList = [];
      var itemListId = [];
      var finalList = [];
      for (var i = 0; i < getItemFind.length; i++) {
        itemListId.push(getItemFind[i]._id)
      }
      // var obj_ids = itemListId.map(function(_id) { return ObjectId(_id); });
      // var findFromItemCategoryList = await db.itemCategories.find({ itemId: { $in: itemListId } })
      var findFromItemCategoryList = await db.itemCategories.find({ itemId: { $in: itemListId } }).populate({
        path: "categoryId",
        select: [
          "title",
          "index",
          "isActive",
        ],
      }).populate({
        path: "subCategoryId",
        select: [
          "title",
          "index",
          "isActive",
        ],
      }).populate({
        path: "itemId",
        select: [
          "title",
          "description",
          "image",
          "index",
          "isActive",
          "price",
        ],
      });
      for (var p = 0; p < findFromItemCategoryList.length; p++) {
        var categoryFilter = loadDashItemFilter.filter(finalList, x => x.categoryId._id === findFromItemCategoryList[p].categoryId._id);
        if (categoryFilter == 0) {
          finalList.push(findFromItemCategoryList[p])
        }
      }

      if (finalList.length > 0) {
        sendResponse.to_user(res, 200, null, "get successfully", finalList);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", finalList);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  categoryToggleChecked: async (req, res) => {
    console.log("raja");
    try {
      const filter = {
        _id: req.body.id,
      };
      const updated = {
        isActive: req.body.isActive
      };
      var success = await db.category.findOneAndUpdate(filter, updated);
      if (success.isActive == false) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Enabled",
          success
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Disabled",
          success
        );
      }

    } catch (e) {
      console.log(e)
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  subCategoryToggleChanged: async (req, res) => {
    console.log("raja");
    try {
      const filter = {
        _id: req.body.id,
      };
      const updated = {
        isActive: req.body.isActive
      };
      var success = await db.subCategory.findOneAndUpdate(filter, updated);
      if (success.isActive == false) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Enabled",
          success
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Disabled",
          success
        );
      }

    } catch (e) {
      console.log(e)
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  itemListToggleChanged: async (req, res) => {
    console.log("raja");
    try {
      const filter = {
        _id: req.body.id,
      };
      const updated = {
        isActive: req.body.isActive
      };
      var success = await db.item.findOneAndUpdate(filter, updated);
      if (success.isActive == false) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Enabled",
          success
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Disabled",
          success
        );
      }

    } catch (e) {
      console.log(e)
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  itemListNameUpdated: async (req, res) => {
    try {
      const filter = { _id: req.body.Id };
      const update = {
        title: req.body.title,
      };
      var success = await db.item.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Updated",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  categoryNameUpdated: async (req, res) => {
    try {
      const filter = { _id: req.body.Id };
      const update = {
        title: req.body.title,
      };
      var success = await db.category.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Updated",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  subCategoryNameUpdated: async (req, res) => {
    try {
      const filter = { _id: req.body.Id };
      const update = {
        title: req.body.title,
      };
      var success = await db.subCategory.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Updated",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  // ADD FAQ API
  addFaq: async (req, res) => {
    try {
      var condition = {
        question: req.body.question,
        answer: req.body.answer,
        userType: req.body.userType,
      };
      var success = await db.faq.findOne({
        question: req.body.question,
        userType: req.body.userType,
      });
      if (success) {
        sendResponse.to_user(res, 200, "Question is already exist", null);
      } else {
        var adminFaq = new db.faq(condition);
        await adminFaq.save();
        sendResponse.to_user(
          res,
          200,
          null,
          "Faq saved successfully",
          adminFaq
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  //GET FAQ

  getFaq: async (req, res) => {
    try {
      if (req.query.userType == 'All') {
        var getFaq = await db.faq.find({});
      } else {
        var getFaq = await db.faq.find({ userType: req.query.userType });
      }
      if (getFaq) {
        sendResponse.to_user(res, 200, null, "Faq get successfully", getFaq);
      } else {
        sendResponse.to_user(res, 404, "Faq not found", " No List Found", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  //UPDATE FAQ
  updateFaq: async (req, res) => {
    try {
      const filter = { _id: req.body.Id };
      const update = {
        question: req.body.question,
        answer: req.body.answer,
        userType: req.body.userType,
      };
      var success = await db.faq.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Faq not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          " Faq updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  /////find faq bu id
  findFaq: async (req, res) => {
    try {
      var findFaq = await db.faq.findById({ _id: req.query.Id });
      if (findFaq) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Faq detail get successfully",
          findFaq
        );
      } else {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Faq Not Found from this Id",
          null
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  //DELETE FAQ
  deleteFaq: async (req, res) => {
    try {
      var success = await db.faq.findByIdAndRemove(req.params.id);
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Faq not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Faq Deleted Successfully",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getProductList: async (req, res) => {
    try {
      if (req.body.type == 'Sub-Category') {
        var getItemFind = await db.item.find({ isActive: true, });
        var itemListId = [];
        for (var i = 0; i < getItemFind.length; i++) {
          itemListId.push(getItemFind[i]._id)
        }
        var findFromItemCategoryList = await db.itemCategories.find({ subCategoryId: req.body.subCategoryId, itemId: { $in: itemListId } }).populate({
          path: "categoryId",
          select: [
            "title",
            "index",
            "isActive",
          ],
        }).populate({
          path: "subCategoryId",
          select: [
            "title",
            "index",
            "isActive",
          ],
        }).populate({
          path: "itemId",
          select: [
            "title",
            "totalAveargeReview",
            "restaurantId",
            "description",
            "image",
            "index",
            "isActive",
            "price",
          ],
        });
      } else {
        var filter = {
          "isActive": true,
          $or: [
            {
              "title": {
                "$regex": req.body.searchKeyword,
                "$options": "i"
              }
            },
            {
              "description": {
                "$regex": req.body.searchKeyword,
                "$options": "i"
              }
            },
          ]
        };
        var getItemFind = await db.item.find(filter);
        var itemListId = [];
        for (var i = 0; i < getItemFind.length; i++) {
          itemListId.push(getItemFind[i]._id)
        }
        // var obj_ids = itemListId.map(function(_id) { return ObjectId(_id); });
        // var findFromItemCategoryList = await db.itemCategories.find({ itemId: { $in: itemListId } })
        var findFromItemCategoryList = await db.itemCategories.find({ itemId: { $in: itemListId } }).populate({
          path: "categoryId",
          select: [
            "title",
            "index",
            "isActive",
          ],
        }).populate({
          path: "subCategoryId",
          select: [
            "title",
            "index",
            "isActive",
          ],
        }).populate({
          path: "itemId",
          select: [
            "title",
            "totalAveargeReview",
            "discountPercentage",
            "restaurantId",
            "description",
            "image",
            "index",
            "isActive",
            "price",
            "priceAfterDiscount"
          ],
        })
      }

      var SubCategoryLst = [];
      if (findFromItemCategoryList.length > 0 && req.body.searchKeyword == '') {
        // for (var j = 0; j < findFromItemCategoryList.length; j++) {
        //   SubCategoryLst.push(findFromItemCategoryList[j].subCategoryId);
        // }
        var finalSubcategoryList = [];
        for (var p = 0; p < findFromItemCategoryList.length; p++) {
          if (findFromItemCategoryList[p].subCategoryId) {
            if (p == 0) {
              finalSubcategoryList.push(findFromItemCategoryList[p].subCategoryId)
            }
            var categoryFilter = loadDashItemFilter.filter(finalSubcategoryList, x => x._id === findFromItemCategoryList[p].subCategoryId._id);
          }

          if (categoryFilter == 0) {
            finalSubcategoryList.push(findFromItemCategoryList[p].subCategoryId)
          }
        }
      } else {
        var getItemFind = await db.item.find({ "isActive": true });
        var itemListId = [];
        for (var i = 0; i < getItemFind.length; i++) {
          itemListId.push(getItemFind[i]._id)
        }
        var subCategoryList = await db.itemCategories.find({ itemId: { $in: itemListId } }).populate({
          path: "subCategoryId",
          select: [
            "title",
            "index",
            "isActive",
          ],
        });
        // for (var j = 0; j < subCategoryList.length; j++) {
        //   SubCategoryLst.push(subCategoryList[j].subCategoryId);
        // }
        var finalSubcategoryList = [];
        for (var p = 0; p < subCategoryList.length; p++) {
          if (subCategoryList[p].subCategoryId) {
            if (p == 0) {
              finalSubcategoryList.push(subCategoryList[p].subCategoryId)

            }
            var categoryFilter = loadDashItemFilter.filter(finalSubcategoryList, x => x._id === subCategoryList[p].subCategoryId._id);
          }

          if (categoryFilter == 0) {
            finalSubcategoryList.push(subCategoryList[p].subCategoryId)
          }
        }
      }
      if (findFromItemCategoryList != "") {
        sendResponse.to_user(res, 200, null, "get successfully", {
          itemDetils: findFromItemCategoryList,
          subCategoryList: finalSubcategoryList,
        });
        // sendResponse.to_user(
        //   res,
        //   200,
        //   null,
        //   "get successfully",
        //   findFromItemCategoryList
        // );
      } else {
        sendResponse.to_user(res, 200, null, "No Data available", {
          itemDetils: findFromItemCategoryList,
          subCategoryList: SubCategoryLst,
        });
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getItemListInCategoryId: async (req, res) => {
    try {
      var itemData = await db.itemCategories
        .find({
          categoryId: req.query._id,
        }).populate({
          path: "categoryId",
          select: [
            "title",
            "index",
            "isActive",
          ],
        }).populate({
          path: "subCategoryId",
          select: [
            "title",
            "index",
            "isActive",
          ],
        }).populate({
          path: "itemId",
          select: [
            "title",
            "description",
            "image",
            "index",
            "isActive",
          ],
        })


      if (itemData != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          itemData
        );
      } else {
        sendResponse.to_user(res, 400, null, "No added group available", null);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  addRecipes: async (req, res) => {
    try {
      var data = {
        title: req.body.title,
        description: req.body.description,
        status: 1,
      };
      var Recipes = new db.Recipes(data);
      await Recipes.save();
      if (Recipes) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          Recipes
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", Recipes);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getRecipesDetails: async (req, res) => {
    try {
      var obj = await db.Recipes.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateRecipes: async (req, res) => {
    try {
      const filter = { _id: req.body.Id };
      const update = {
        title: req.body.title,
        description: req.body.description,
      };
      var success = await db.Recipes.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Recipes not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          " Recipes updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  findRecipes: async (req, res) => {
    try {
      var findRecipes = await db.Recipes.findById({ _id: req.query.Id });
      if (findRecipes) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Recipes detail get successfully",
          findRecipes
        );
      } else {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Recipes Not Found from this Id",
          null
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  deleteRecipes: async (req, res) => {
    try {
      var success = await db.Recipes.findByIdAndRemove(req.params.id);
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Recipes not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Recipes Deleted Successfully",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  addCoupon: async (req, res) => {
    try {
      var couponExpirationDate = new Date(req.body.couponExpirationDate); //req.body.expiryTime
      var condition = {
        couponName: req.body.couponName,
        status: 1,
      };
      data = {
        couponName: req.body.couponName,
        emailId: req.body.emailId,
        discountPercentage: req.body.discountPercentage,
        description: req.body.description,
        // expiryTime: Date.now() + (req.body.expiryTime * 86,400)
        couponExpirationDate: couponExpirationDate,
      };
      var success = await db.coupon.findOne(condition);
      if (success) {
        sendResponse.to_user(
          res,
          409,
          "DATA_ALREADY_EXIST",
          "Coupon already taken",
          null
        );
      } else {
        var obj = new db.coupon(data);
        await obj.save();
        sendResponse.to_user(res, 200, null, "Coupon added successfully", obj);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  forgotPassword: async (req, res) => {
    try {
      var condition = {
        username: req.body.emailId,
        // status: 1,
      };
      var userData = await db.restaurant.findOne(condition);
      if (!userData) {
        sendResponse.to_user(res, 400, null, "Email ID doesn't Exist", null);
      } else {
        var otpExpiryTime = 10
        var now = Date.now();
        var time =
          now + otpExpiryTime * 60 * 1000; /24 hrs in ms/
        var otpGen = random(999999, 111111); // random integer between 10 and 50
        userData.otp = otpGen;
        userData.otpExpireTime = time;
        userData.verifyOtp = true;
        await userData.save();
        // var mailDbData = await db.plantRules.findOne({
        //   typeCode: "gmail",
        //   status: 1,
        // });

        var mailer = nodemailer.createTransport({
          service: "gmail",//mailDbData.typeCode,
          auth: {
            user: "info@twamashrita.com",
            pass: "rfvckszktcemicqo"

          },
        });
        var email = {
          // from: "info@5wh.com",
          from: "Twamashrita Support<" + "info@twamashrita.org"/* mailDbData.emailId */ + ">",
          to: req.body.emailId,
          subject: "Account Recover Password",
          text:
            "Hey Please use the code" +
            otpGen +
            "It is only valid for " + otpExpiryTime +
            " minutes.",
          html:
            "Dear " +
            userData.name +
            ",<br><br>" +
            "We've received a password reset request from your account. If you did not make this request, please ignore this email.<br><br>" +
            "Please reset your password by entering the 6-digit OTP given below, which is only valid for 10-minutes. Don't disclose the OTP with anybody for security reasons.<br><br> " +
            "The One Time Password (OTP) is: <b>" +
            otpGen +
            "<br><br>" +
            "Thanks and Regards,<br><br>Support Team<br>Twamashrita Food",
        };
        mailer.sendMail(email, function (err) {
          if (err) {
            sendResponse.to_user(
              res,
              400,
              err,
              "Please use valid email address"
            );
            // return;
          } else {
            console.log(res);
            sendResponse.to_user(
              res,
              200,
              null,
              "OTP Sent to Your Email",
              null
            );
          }
        });
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getOtpTime: async (req, res) => {
    try {
      var emailOfUser = await db.restaurant.find({ username: req.query.id });
      var optTime = emailOfUser[0].otpExpireTime;
      if (emailOfUser != "") {
        sendResponse.to_user(res, 200, null, "user get successfully", optTime);
      } else {
        sendResponse.to_user(
          res,
          200,
          "NO_CONTENT",
          "No user Available",
          null
        );
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  //VERIFYOTP
  verifyOtp: async (req, res) => {
    try {
      var condition = {
        username: req.body.emailId,
      };
      var userData = await db.restaurant.findOne(condition);
      if (!userData) {
        sendResponse.to_user(res, 400, null, "Email ID doesn't Exist", null);
      } else if (userData.otp != req.body.otp) {
        sendResponse.to_user(res, 202, null, " Invalid OTP", null);
      } else {
        userData.verifyOtp = true;
        await userData.save();

        sendResponse.to_user(res, 200, null, "OTP verified successfully", null);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  resetPassword: async (req, res) => {
    try {
      if (req.body.newPassword == req.body.confirmPassword) {
        var success = await db.restaurant.findOne({
          username: req.body.emailId,
          verifyOtp: true,
        });
        if (!success) {
          sendResponse.to_user(res, 400, null, "Email ID doesn't Exist", null);
        } else {
          await db.restaurant.findOneAndUpdate(
            {
              username: req.body.emailId,
            },
            {
              $set: {
                password: req.body.newPassword,
                verifyOtp: false,
              },
            },
            { new: true }
          );
          sendResponse.to_user(
            res,
            200,
            null,
            "Password reset successfully!!",
            null
          );
        }
      } else {
        sendResponse.to_user(
          res,
          400,
          null,
          "New password and confirm password don't match",
          null
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addFoodRule: async (req, res) => {
    try {
      var data = {
        typeCode: req.body.typeCode,
        Value: req.body.Value,
        Unit: req.body.Unit,
        description: req.body.description,
      };
      var foodRule = new db.foodRule(data);
      await foodRule.save();
      if (foodRule) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          foodRule
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", foodRule);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  createRestaurantDetails: async (req, res) => {
    try {
      var restaurantDetailsData = JSON.parse(req.body.restaurantDetailsData);
      var fssaiDetailsData = JSON.parse(req.body.fssaiDetailsData)
      var ownerAndLocationDetailsData = JSON.parse(req.body.ownerAndLocationDetailsData)
      var GSTINPANDetailsData = JSON.parse(req.body.GSTINPANDetailsData)
      var bankDetailsData = JSON.parse(req.body.bankDetailsData)

      var restaurantFind = await db.restaurant.findOne({ username: ownerAndLocationDetailsData.invoicingEmailID })


      if (restaurantFind) {
        sendResponse.to_user(
          res,
          201,
          null,
          "Already Existed.",
          restaurantFind
        );

      } else {

        var i = 0;
        var j = 0;
        var k = 0;
        var restaurantImage = [];
        var imageArray = req.files;
        var panDocUpload = [];
        var bankPassbookUpload = []

        if (imageArray["restaurantImage"]) {
          imageArray["restaurantImage"].forEach(async (img) => {
            if (
              img["mimetype"] == "image/jpeg" ||
              img["mimetype"] == "image/png"
            ) {
              restaurantImage.push({
                Image: img["path"],
                filename: img["filename"],
              });
              i++;
            } else {
              sendResponse.to_user(
                res,
                400,
                "File_type_Error",
                "Please upload image file for image"
              );
            }
          });
        }

        if (imageArray["panDocUpload"]) {
          imageArray["panDocUpload"].forEach((txt) => {
            if (txt["mimetype"] == "text/plain" ||
              txt["mimetype"] ==
              "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
              txt["mimetype"] == "application/msword" ||
              txt["mimetype"] == "application/pdf") {
              panDocUpload.push({
                text: txt["path"],
                filename: imageArray.panDocUpload[0].originalname,
                fileType: imageArray.panDocUpload[0].mimetype,
              });
              j++;
            } else {
              sendResponse.to_user(
                res,
                400,
                "File_type_Error",
                "Please upload text,docs,excel,pdf file for text"
              );
            }
          });
        }
        if (imageArray["bankPassbookUpload"]) {
          imageArray["bankPassbookUpload"].forEach((txt) => {
            if (txt["mimetype"] == "text/plain" ||
              txt["mimetype"] ==
              "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
              txt["mimetype"] == "application/msword" ||
              txt["mimetype"] == "application/pdf") {
              bankPassbookUpload.push({
                text: txt["path"],
                filename: imageArray.bankPassbookUpload[0].originalname,
                fileType: imageArray.bankPassbookUpload[0].mimetype,
              });
              k++;
            } else {
              sendResponse.to_user(
                res,
                400,
                "File_type_Error",
                "Please upload text,docs,excel,pdf file for text"
              );
            }
          });
        }



        // start restaurant credential
        var Password = generator.generate({
          length: 8,
          numbers: true,
        });
        var restaurantPwd = Password;//'Raj@123$';
        var restaurantEmail = ownerAndLocationDetailsData.invoicingEmailID;
        var restaurantName = restaurantDetailsData.restaurantName;

        var advanceBookingAvailable;
        if (restaurantDetailsData.advanceBookingAvailable == 'Yes') {
          advanceBookingAvailable = true;
        } else {
          advanceBookingAvailable = false;
        }

        var openTime = ownerAndLocationDetailsData.opensTimeAt.slice(0, 2)
        var closeTime = ownerAndLocationDetailsData.closesTimeAt.slice(0, 2)

        if (openTime > 12) {
          var hourTime = openTime - 12//12 hour format
          var finalOpenTime = ownerAndLocationDetailsData.opensTimeAt + ' ' + 'PM';

        } else {
          var finalOpenTime = ownerAndLocationDetailsData.opensTimeAt + ' ' + 'AM';
        }
        if (closeTime > 12) {
          var hourTime = closeTime - 12//12 hour format
          var finalCloseTime = ownerAndLocationDetailsData.closesTimeAt + ' ' + 'PM';
        } else {
          var finalCloseTime = ownerAndLocationDetailsData.closesTimeAt + ' ' + 'AM';
        }

        var locationData = {
          // address: restaurantDetailsData.areaName,
          latitude: ownerAndLocationDetailsData.latitude,
          longitude: ownerAndLocationDetailsData.longitude,

        }
        var pointDataSuccess = await db.point({ coordinates: locationData });
        await pointDataSuccess.save();

        if (pointDataSuccess) {
          var restaurantDetailData = {
            // address: restaurantDetailsData.areaName,postalCode
            name: restaurantDetailsData.restaurantName,
            mobileNumber: restaurantDetailsData.mobileNumber,
            image: restaurantImage[0].Image,
            area: JSON.parse(restaurantDetailsData.areaName),
            state: JSON.parse(restaurantDetailsData.state),
            city: JSON.parse(restaurantDetailsData.city),
            address: ownerAndLocationDetailsData.address,
            password: restaurantPwd,
            username: restaurantEmail,
            openTime: finalOpenTime,
            closeTime: finalCloseTime,
            location: pointDataSuccess._id,
            advanceBookingAvailable: advanceBookingAvailable,
            postalCode: ownerAndLocationDetailsData.postalCode
          }
          var restaurantDetailDataSuccess = await db.restaurant(restaurantDetailData);
          await restaurantDetailDataSuccess.save();
        }
        if (restaurantDetailDataSuccess) {

          //////End/////////
          var fssaiDetailsData = {
            restaurantId: restaurantDetailDataSuccess._id,
            registrationNumber: fssaiDetailsData.fssaiRegistrationNumber,
            licenseType: fssaiDetailsData.fssaiLicenseType,
            firmName: fssaiDetailsData.fssaiFirmName,
            address: fssaiDetailsData.fssaiAddress,
            expiryDt: fssaiDetailsData.fssaiExpirationDate,

          }
          var fssaiDetailsDataSuccess = await db.fssaiDetails(fssaiDetailsData);
          await fssaiDetailsDataSuccess.save();
        }
        if (fssaiDetailsDataSuccess) {
          var managerDetails = {
            managerName: ownerAndLocationDetailsData.managerName,
            managerEmail: ownerAndLocationDetailsData.managerEmail,
            managerNumber: ownerAndLocationDetailsData.managerNumber,

          }
          var managerDataSuccess = await db.manager(managerDetails);
          await managerDataSuccess.save();
        }
        if (managerDataSuccess) {

          var ownerDataDetails = {
            ownerName: ownerAndLocationDetailsData.managerName,
            ownerEmail: restaurantEmail,
            ownerNumber: ownerAndLocationDetailsData.managerNumber,
            email: restaurantEmail,
            userType: ownerAndLocationDetailsData.ownerOrManagerType,
            restaurants: restaurantDetailDataSuccess._id,
            isManagerOwnerSame: ownerAndLocationDetailsData.isManagerAndTheOwnerTheSame,
            wantToGetUpdatesViaWhatsApp: ownerAndLocationDetailsData.wantToGetUpdatesViaWhatsApp,
            whatsAppNumber: ownerAndLocationDetailsData.whatsAppNumber
          }

          var ownerDataSuccess = await db.ownerData(ownerDataDetails);
          await ownerDataSuccess.save();


          var operationHourDetails = {
            monDay: ownerAndLocationDetailsData.monDay,
            tuesDay: ownerAndLocationDetailsData.tuesDay,
            wednesDay: ownerAndLocationDetailsData.wednesDay,
            thursDay: ownerAndLocationDetailsData.thursDay,
            friday: ownerAndLocationDetailsData.friday,
            saturDay: ownerAndLocationDetailsData.saturDay,
            sunDay: ownerAndLocationDetailsData.sunDay,

          }
          var operationHourDataSuccess = await db.weekDays(operationHourDetails);
          await operationHourDataSuccess.save();
        }

        if (operationHourDataSuccess) {
          var fileStorageDataValue = {
            // fileCategory: GSTINPANDetailsData.panDocUploadType,
            fileType: panDocUpload[0].fileType,
            fileName: panDocUpload[0].filename,
            filePath: panDocUpload[0].text
          }
          var fileStorageDataSuccess = await db.fileStorage(fileStorageDataValue);
          await fileStorageDataSuccess.save();


          var GSTINPANDetailsDataValue = {
            gstCategory: GSTINPANDetailsData.gstCategory,
            pan: GSTINPANDetailsData.panNumber,
            ownerId: ownerDataSuccess._id,
            fileInfo: fileStorageDataSuccess._id
          }
          var GSTINPANDetailsDataSuccess = await db.gstPanDetails(GSTINPANDetailsDataValue);
          await GSTINPANDetailsDataSuccess.save();
        }

        if (GSTINPANDetailsDataSuccess) {

          var bankPassbookFileStorageDataValue = {
            // fileCategory: bankPassbookUpload[0].fileType,
            fileType: bankPassbookUpload[0].fileType,
            fileName: bankPassbookUpload[0].filename,
            filePath: bankPassbookUpload[0].text
          }
          var bankPassbookFileStorageDataSuccess = await db.fileStorage(bankPassbookFileStorageDataValue);
          await bankPassbookFileStorageDataSuccess.save();

          var bankDetailsDataValue = {
            restaurantId: restaurantDetailDataSuccess._id,
            beneficiaryName: bankDetailsData.beneficiaryName,
            accountNo: bankDetailsData.bankAccountNumber,
            accountType: bankDetailsData.selectAccountType,
            ifscCode: bankDetailsData.bankIFSCCode,
            fileInfo: bankPassbookFileStorageDataSuccess._id

          }
          var bankDetailsDataSuccess = await db.bankDetails(bankDetailsDataValue);
          await bankDetailsDataSuccess.save();
        }

        if (bankDetailsDataSuccess) {
          var mailer = nodemailer.createTransport({
            service: "gmail",//mailDbData.typeCode,
            auth: {
              user: "info@twamashrita.com",
              pass: "rfvckszktcemicqo"
              // user: "info@twamashrita.org",//mailDbData.emailId,
              // pass: "iakoztjtlpydrfzd"//encryptDecrypt.decrypt(mailDbData.password),
            },
          });
          var email = {
            // from: "info@5wh.com",
            from: "Twamashrita Support<" + "info@twamashrita.org"/* mailDbData.emailId */ + ">",
            to: restaurantEmail,
            subject: "Your Password",
            text: "Your Password",
            html:
              "Dear " +
              restaurantName +
              ",<br>" + "Your Email Id is " + restaurantEmail + "<br><br>" +
              ",<br>" + "Your One Time Password is " + restaurantPwd + " which you need to change in after login then go to the my profile page and changed your password.<br><br>" +
              "Thanks and Regards,<br>Twamashrita Food.",
          };
          mailer.sendMail(email, function (err) {
            if (err) {
              sendResponse.to_user(
                res,
                400,
                err,
                "incorrect email."
              );
            } else {
              console.log(res);

              sendResponse.to_user(
                res,
                200,
                null,
                restaurantDetailDataSuccess,
                "Password Sent to Your Email Id"
              );
            }
          });
          // sendResponse.to_user(
          //   res,
          //   200,
          //   null,
          //   "Submitted",
          //   bankDetailsDataSuccess
          // );
        } else {
          sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", restaurantDetailDataSuccess);
        }
      }


    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getCategory: async (req, res) => {
    try {
      var getCategory = await db.category.find({});
      if (getCategory) {
        sendResponse.to_user(res, 200, null, "get successfully", getCategory);
      } else {
        sendResponse.to_user(res, 404, "not found", " No List Found", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getSubCategory: async (req, res) => {
    try {
      var subCategoryData = await db.itemCategories
        .find({
          categoryId: req.query.categoryId,
          subCategoryId: { $ne: null }
        }).populate({
          path: "categoryId",
          select: [
            "title",
            "index",
            "isActive",
          ],
        }).populate({
          path: "subCategoryId",
          select: [
            "title",
            "index",
            "isActive",
          ],
        })
      // var finalList = [];
      // for (var p = 0; p < subCategoryData.length; p++) {
      //   if (subCategoryData[p].subCategoryId) {
      //     var categoryFilter = loadDashItemFilter.filter(finalList, x => x.subCategoryId._id === subCategoryData[p].subCategoryId._id);
      //   }

      //   if (categoryFilter == 0) {
      //     finalList.push(subCategoryData[p])
      //   }
      // }

      var finalList = [];
      for (var p = 0; p < subCategoryData.length; p++) {
        if (subCategoryData[p].subCategoryId) {
          if (p == 0) {
            finalList.push(subCategoryData[p].subCategoryId)

          }
          var categoryFilter = loadDashItemFilter.filter(finalList, x => x._id === subCategoryData[p].subCategoryId._id);
        }

        if (categoryFilter == 0) {
          finalList.push(subCategoryData[p].subCategoryId)
        }
      }

      if (finalList.length > 0) {
        sendResponse.to_user(res, 200, null, "get successfully", finalList);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", finalList);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },

















  getSubCategoryList: async (req, res) => {
    try {
      var subCategoryData = await db.itemCategories
        .find({
          categoryId: req.query.categoryId,
        }).populate({
          path: "categoryId",
          select: [
            "title",
            "index",
            "isActive",
          ],
        }).populate({
          path: "subCategoryId",
          select: [
            "title",
            "index",
            "isActive",
          ],
        }).populate({
          path: "itemId",
          select: [
            "title",
            "description",
            "image",
            "index",
            "isActive",
          ],
        })


      if (subCategoryData != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          subCategoryData
        );
      } else {
        sendResponse.to_user(res, 400, null, "No added group available", null);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getItemCategoryList: async (req, res) => {
    try {
      var itemListData = await db.itemCategories
        .find({
          subCategoryId: req.query.subCategoryId,
        }).populate({
          path: "categoryId",
          select: [
            "title",
            "index",
            "isActive",
          ],
        }).populate({
          path: "subCategoryId",
          select: [
            "title",
            "index",
            "isActive",
          ],
        }).populate({
          path: "itemId",
          select: [
            "title",
            "description",
            "image",
            "index",
            "isActive",
            "price",
            "typeOfFood",

          ],
        })


      if (itemListData != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          itemListData
        );
      } else {
        sendResponse.to_user(res, 400, null, "No added group available", null);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getItemsTestingList: async (req, res) => {
    try {
      var filter = {
        "restaurantId": req.body.restaurantId,
      };
      var getItemFind = await db.item.find(filter);
      var categoryList = [];
      var itemListId = [];
      var finalList = [];
      for (var i = 0; i < getItemFind.length; i++) {
        itemListId.push(getItemFind[i]._id)
      }
      // var obj_ids = itemListId.map(function(_id) { return ObjectId(_id); });
      // var findFromItemCategoryList = await db.itemCategories.find({ itemId: { $in: itemListId } })
      var findFromItemCategoryList = await db.itemCategories.find({ itemId: { $in: itemListId } }).populate({
        path: "categoryId",
        select: [
          "title",
          "index",
          "isActive",
        ],
      }).populate({
        path: "subCategoryId",
        select: [
          "title",
          "index",
          "isActive",
        ],
      }).populate({
        path: "itemId",
        select: [
          "title",
          "description",
          "image",
          "index",
          "isActive",
          "price",
          "typeOfFood",
        ],
      });

      for (var p = 0; p < findFromItemCategoryList.length; p++) {
        categoryList.push({
          _id: findFromItemCategoryList[p].categoryId._id,
          title: findFromItemCategoryList[p].categoryId.title,
          expandable: true,
          level: 0,
        })
      }
      for (var i = 0; i < categoryList.length; i++) {
        //Category Pushed.
        finalList.push({
          _id: categoryList[i]._id,
          title: categoryList[i].title,
          expandable: true,
          level: 0,
        })
        //Sub Category Pushed.
        for (var j = 0; j < findFromItemCategoryList.length; j++) {

          if (categoryList[i]._id.toString() == findFromItemCategoryList[j].categoryId._id.toString()) {

            finalList.push(
              {
                _id: findFromItemCategoryList[j].subCategoryId._id,
                title: findFromItemCategoryList[j].subCategoryId.title,
                categoryId: categoryList[i]._id,
                expandable: false,
                level: 1,
              })
          }
        }
        finalList.push({
          title: 'add new sub-category',
          expandable: false,
          level: 1,
          isButton: true
        })

      }

      if (finalList.length > 0) {
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          finalList
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", finalList);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  addblogs: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var data = {
        title: req.body.title,
        serviceType: serviceType,
        description: req.body.description,
        profilePicture: filePath,
        status: 1,
      };
      var blogs = new db.blogs(data);
      await blogs.save();
      if (blogs) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          blogs
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", blogs);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getblogs: async (req, res) => {
    try {
      var obj = await db.blogs.find({}).sort({ "status": 1 });
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  findblogs: async (req, res) => {
    try {
      var findblogs = await db.blogs.findById({ _id: req.query.Id });
      if (findblogs) {
        sendResponse.to_user(
          res,
          200,
          null,
          "blogs detail get successfully",
          findblogs
        );
      } else {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Recipes Not Found from this Id",
          null
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateblogs: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      const filter = { _id: req.body.blogId };
      const update = {
        title: req.body.title,
        serviceType: req.body.serviceType,
        description: req.body.description,
        profilePicture: filePath,
        status: 1,
      };
      var success = await db.blogs.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "blogs not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "blogs updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  deleteblogs: async (req, res) => {
    try {
      var success = await db.blogs.findByIdAndRemove(req.params.id);
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "blogs not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "blogs Deleted Successfully",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },

  getgemologicalAndRudraksha: async (req, res) => {
    try {
      var obj = await db.gemologicalAndRudraksha.find({}).sort({ "status": 1 });
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  addgemologicalAndRudraksha: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var data = {
        category: req.body.category,
        title: req.body.title,
        price: req.body.price,
        description: req.body.description,
        profilePicture: filePath,
        status: 1,
      };
      var gemologicalAndRudraksha = new db.gemologicalAndRudraksha(data);
      await gemologicalAndRudraksha.save();
      if (gemologicalAndRudraksha) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          gemologicalAndRudraksha
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", gemologicalAndRudraksha);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  editgemologicalAndRudraksha: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      const filter = { _id: req.body.gemologicalAndRudrakshaId };
      const update = {
        category: req.body.category,
        title: req.body.title,
        price: req.body.price,
        description: req.body.description,
        profilePicture: filePath,
        status: 1,
      };
      var success = await db.gemologicalAndRudraksha.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "blogs not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "blogs updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  deletegemologicalAndRudraksha: async (req, res) => {
    try {
      var success = await db.gemologicalAndRudraksha.findByIdAndRemove(req.params.id);
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "blogs not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "blogs Deleted Successfully",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  auditRestaurant: async (req, res) => {
    try {

      if (req.body.status == 1) {
        var isActive = true;

      } else {
        var isActive = false;

      }

      var auditRestaurantUpdate = await db.restaurant.findOneAndUpdate(
        {
          _id: req.body.restaurantId,
        },
        {
          $set: {
            status: req.body.status,
            isActive: isActive
          },
        },
        { new: true }
      );
      if (auditRestaurantUpdate) {
        var data = {
          restaurantId: req.body.restaurantId,
          title: req.body.title,
          description: req.body.description,
          status: req.body.status,
        };
        var responseAwaitedSave = await db.responseAwaited(data);
        await responseAwaitedSave.save();
      }
      if (responseAwaitedSave) {

        var mailer = nodemailer.createTransport({
          service: "gmail",//mailDbData.typeCode,
          auth: {
            user: "info@twamashrita.com",
            pass: "rfvckszktcemicqo"
            // user: "info@twamashrita.org",//mailDbData.emailId,
            // pass: "iakoztjtlpydrfzd"//encryptDecrypt.decrypt(mailDbData.password),
          },
        });
        var email = {
          // from: "info@5wh.com",
          from: "Twamashrita Support<" + "info@twamashrita.org"/* mailDbData.emailId */ + ">",
          to: req.body.userEmailId,
          subject: "Restaurant Audit - " + req.body.title,
          text: "Restaurant",
          html:
            "Dear " +
            req.body.userName +
            ",<br><br>" + req.body.description + "<br><br>" +
            "Thanks and Regards,<br>Twamashrita Food.",
        };
        mailer.sendMail(email, function (err) {
          if (err) {
            sendResponse.to_user(
              res,
              400,
              err,
              "Restaurant Audit Successfully but email not sending bocz incorrect email."
            );
            // return;
          } else {
            console.log(res);
            sendResponse.to_user(
              res,
              200,
              null,
              "Audited",
              responseAwaitedSave
            );
          }
        });
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  newRestaurantList: async (req, res) => {
    try {
      var filter = {
        $or: [
          {
            status: 0,
          },
          {
            status: 2,
          },
        ],
      };

      var obj = await db.restaurant.find(filter);
      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          obj
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getOrderList: async (req, res) => {
    try {
      var obj = await db.order.find({}).populate({
        path: "orderItem",
        select: [
          "title",
          "description",
          "price",
          "image",
          "index",
          "isActive",
          "preparationTime",
          "thaliFood",
          "preparationTime",
          "quantity"
        ],
      }).populate({
        path: "user",
        select: [
          "name",
          "email",
          "role",
          "phone",
          "isActive"

        ],
      }).populate({
        path: "deliveryAddress",
        select: [
          "details",
          "deliveryAddress"
        ],
      });


      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          obj
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getPastOrder: async (req, res) => {
    try {
      console.log(Date.now())
      console.log(new Date())
      if (req.query.status == 'All') {
        var filter = {
          restaurant: req.query.restaurantId,
          // $or: [
          //   {
          //     "statuses[0].status": 1,
          //   },
          //   {
          //     "statuses[0].status": 2,
          //   },
          // ],
        };
      } else {
        var filter = {
          restaurant: req.query.restaurantId,
          // "statuses[0].status": req.query.status,
        };
      }

      var obj = await db.order.find(filter).populate({
        path: "restaurant",
        select: [
          "name",
          "description",
          "image",
          "area",
          "address",
          "deliveryCharges",
          "reviewData",
          "username",
        ],
      }).populate({
        path: "orderItem",
        select: [
          "title",
          "description",
          "price",
          "image",
          "index",
          "isActive",
          "preparationTime",
          "thaliFood",
          "preparationTime",
          "dicountedPrice",
          "quantity"
        ],
      }).populate({
        path: "user",
        select: [
          "name",
          "email",
          "role",
          "phone",
          "isActive"

        ],
      }).populate({
        path: "deliveryAddress",
        select: [
          "details",
          "deliveryAddress"
        ],
      });
      // for (var i = 0; i < obj.length; i++) {
      //   for (var j = 0; j < obj[i].address.length; j++) {
      //     var addressName = await db.address.findOne({
      //       _id: obj[i].address[j],
      //     });
      //     if (addressName) {
      //       var addressId = addressName._id;
      //       var deliveryAddress = addressName.deliveryAddress;
      //       var label = addressName.label;
      //       var selected = addressName.selected;
      //       obj[i].address[j] = [addressId, deliveryAddress, label, selected];
      //     }
      //   }
      // }

      var finalOrderList = [];
      var sendOrderList = []
      var today = new Date();
      var currentYear = today.getFullYear();
      if (obj != "") {

        // for (var i = 0; i < obj.length; i++) {
        //   var canItPushToArray = true;

        //   if (obj[i].customerExpectationDate != []) {
        //     obj[i].customerExpectationDate.forEach((element) => {
        //       let leaveYear = element.getFullYear();
        //       if (currentYear == leaveYear) {
        //         var findDateIndex = obj[i].customerExpectationDate.findIndex(
        //           (findDate) =>
        //             formatDate(new Date(findDate)) === formatDate(new Date(today))
        //         );

        //         if (findDateIndex > -1) {
        //           canItPushToArray = false;
        //         }
        //       }
        //     });
        //   }
        //   if (!canItPushToArray)
        //     finalOrderList.push(obj[i]);

        //   var findDateDateMatchIndex = obj[i].customerExpectationDate.findIndex(
        //     (findDate) => formatDate(new Date(findDate)) === formatDate(new Date(today))
        //   );


        // }
        // if (req.query.status == 'All') {
        //   var status = 1;
        // } else {
        //   var status = req.query.status
        // }



        // for (var p = 0; p < finalOrderList.length; p++) {
        //   for (var k = 0; k < finalOrderList[p].statuses.length; k++) {
        //     if (k == findDateDateMatchIndex) {
        //       if (finalOrderList[p].statuses[k].status == status || (req.query.status == 'All' && finalOrderList[p].statuses[k].status < 3)) {
        //         finalOrderList[p].statuses = finalOrderList[p].statuses[k]
        //         finalOrderList[p].orderStatuses = finalOrderList[p].orderStatuses[k]
        //         finalOrderList[p].customerExpectationDate = finalOrderList[p].customerExpectationDate[k]

        //         sendOrderList.push(finalOrderList[p])
        //       }
        //     }
        //   }
        // }

        // //end of off days check
        // function formatDate(date) {
        //   var d = new Date(date),
        //     month = "" + (d.getMonth() + 1),
        //     day = "" + d.getDate(),
        //     year = d.getFullYear();

        //   if (month.length < 2) month = "0" + month;
        //   if (day.length < 2) day = "0" + day;

        //   return [year, month, day].join("-");
        // }

        sendOrderList = obj;

        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          sendOrderList
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", sendOrderList);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  downLoadPastOrderRecord: async (req, res) => {
    try {
      let users = [];

      var filter = {
        restaurant: req.query.restaurantId,
        status: 5,
      };
      var regData = await db.order.find(filter).populate({
        path: "restaurant",
        select: [
          "name",
          "description",
          "image",
          "area",
          "address",
          "deliveryCharges",
          "reviewData",
          "username",
        ],
      }).populate({
        path: "orderItem",
        select: [
          "title",
          "description",
          "price",
          "image",
          "index",
          "isActive",
          "thaliFood",
          "preparationTime",
          "quantity"
        ],
      }).populate({
        path: "user",
        select: [
          "name",
          "email",
          "role",
          "phone",
          "isActive"

        ],
      }).populate({
        path: "deliveryAddress",
        select: [
          "details",
          "deliveryAddress"
        ],
      });

      for (const regs of regData) {
        regs["userName"] = regs.restaurant[0].name;
        regs["restaurantName"] = regs.user.name;
        if (regs.deliveryAddress) {
          regs["delivery"] = regs.deliveryAddress.deliveryAddress;
        } else {
          regs["delivery"] = 'Atala,balianta,SDM';
        }
      }
      regData.forEach((user) => {
        const { orderId, userName, restaurantName, delivery, updatedAt, paidAmount/* , userName, restaurantName,
          deliveryAddress, Total */} = user;
        users.push({
          orderId, userName, restaurantName, delivery, updatedAt, paidAmount/* , emailId, age,
          gender, ageGroup, participatingIn, price, district, transactionId, mobileNumber, nameOfInstitute */
        })
      })
      const csvFields = ["orderId", "total"];
      const csvParser = new CsvParser({ csvFields });
      const csvData = csvParser.parse(users);
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", "attatchment:filename=regData.csv");
      res.status(200).end(csvData);

    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateStatus: async (req, res) => {
    try {

      // var bulkOrderFind = await db.bulkOrder.findOne({ "orderLocationList.orderId": req.body.orderId, delivered: 0 }).populate({
      //   path: "orderLocationList.orderId",
      //   select: [
      //     "orderAmount",
      //     "paidAmount",
      //   ],
      // });


      if (req.body.statusType == 'Placed') {
        req.body.status = 1;
      } else if (req.body.statusType == 'Accepted') {
        req.body.status = 2;
      } else if (req.body.statusType == 'Prepared') {
        req.body.status = 3;
      } else if (req.body.statusType == 'Cooked') {
        req.body.status = 4;
      } else if (req.body.statusType == 'Ready') {
        req.body.status = 5;
      } else if (req.body.statusType == 'Picked') {
        req.body.status = 6;
      } else if (req.body.statusType == 'cancel') {
        req.body.status = 9;
      } else if (req.body.statusType == 'Delivered') {
        req.body.status = 7;
      }
      var restaurantOrderStatus = await db.order.findOne({ _id: req.body.orderId }).populate({
        path: "user",
        select: [
          "name",
          "email",
        ],
      });

      var today = new Date();

      var findDateDateMatchIndex = restaurantOrderStatus.customerExpectationDate.findIndex(
        (findDate) => formatDate(new Date(findDate)) === formatDate(new Date(today))
      );


      for (var k = 0; k < restaurantOrderStatus.statuses.length; k++) {
        if (k == findDateDateMatchIndex) {
          // restaurantOrderStatus.statuses[k].orderStatusId

          var orderStatusList = restaurantOrderStatus.orderStatuses[k].orderStatus;

          var time = req.body.newdateTime;

          for (var k = 0; k < orderStatusList.length; k++) {
            if ([k] == orderStatusList.length - 1) {
              orderStatusList[k].time = time
            }
          }
          orderStatusList.push({
            statusType: req.body.statusType,
            reasonForDelay: req.body.reasonForDelay
          });
          var statusList = []
          statusList = restaurantOrderStatus.statuses;
          for (var h = 0; h < statusList.length; h++) {
            if ([h] == findDateDateMatchIndex) {
              statusList[h].status = req.body.status
            }
          }

          var orderStatusesList = []
          orderStatusesList = restaurantOrderStatus.orderStatuses;
          for (var m = 0; m < orderStatusesList.length; m++) {
            if ([m] == findDateDateMatchIndex) {
              orderStatusesList[m].orderStatus = orderStatusList
            }
          }


          var orderUpdate = await db.order.findOneAndUpdate(
            {
              _id: req.body.orderId,
            },
            {
              $set: {
                statuses: statusList,
                orderStatuses: orderStatusesList
              },
            },
            { new: true }
          );
        }
      }
      function formatDate(date) {
        var d = new Date(date),
          month = "" + (d.getMonth() + 1),
          day = "" + d.getDate(),
          year = d.getFullYear();

        if (month.length < 2) month = "0" + month;
        if (day.length < 2) day = "0" + day;

        return [year, month, day].join("-");
      }
      if (req.body.statusType == 'Delivered') {
        var riderData = await db.rider.findOneAndUpdate(
          { _id: restaurantOrderStatus.rider },
          {
            isActive: true,

          },
          {
            timestamps: false
          }
        );

        // var users = [];
        // var bulkOrderFind = await db.bulkOrder.findOne({ "orderLocationList.orderId": req.body.orderId }).populate({
        //   path: "orderLocationList.orderId",
        //   select: [
        //     "orderAmount",
        //     "paidAmount",
        //   ],
        // });

        // var orderPriceList = bulkOrderFind.orderLocationList;
        // //login implemeted here.
        // var totalDeliveryCharges = 60;
        // var discountedPrice;
        // var priceListPush = [];

        // for (var i = 0; i < orderPriceList.length; i++) {
        //   this.priceListPush.push(Number(this.cartDataList[i].orderAmount))
        //   discountedPrice = (totalDeliveryCharges / sumNumberOfPrice) * orderPriceList[i].paidAmount


        // }
        //this.sumNumberOfPrice = priceListPush.reduce((acc, cur) => acc + cur, 0);


        var coupondata = {
          couponName: req.body.couponName,
          couponType: req.body.couponType,
          userType: req.body.userType,
          users: users,
          couponExpirationDate: req.body.couponExpirationDate,
          discountedPrice: req.body.discountedPrice,
        };

        var couponEntry = new db.coupon(coupondata);
        await couponEntry.save();
      }
      if (orderUpdate && req.body.statusType == 'Ready') {

        var mailer = nodemailer.createTransport({
          service: "gmail",//mailDbData.typeCode,
          auth: {
            user: "info@twamashrita.com",
            pass: "rfvckszktcemicqo"

          },
        });
        var email = {
          // from: "info@5wh.com",
          from: "Twamashrita Support<" + "info@twamashrita.org"/* mailDbData.emailId */ + ">",
          to: restaurantOrderStatus.user.email,
          subject: "Order Status",
          text: "Restaurant",
          html:
            "Dear " +
            restaurantOrderStatus.user.name +
            ",<br><br> Your Order is " + req.body.statusType + "<br><br>" +
            "Thanks and Regards,<br>Twamashrita Food.",
        };
        mailer.sendMail(email, function (err) {
          if (err) {
            sendResponse.to_user(
              res,
              400,
              err,
              "Order Ready."
            );
            // return;
          } else {
            console.log(res);
            sendResponse.to_user(
              res,
              200,
              null,
              "Order",
              orderUpdate
            );
          }
        });
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", orderUpdate);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  restaurantDetailsUpdate: async (req, res) => {
    try {

      var restaurantImage = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (req.body.advanceBookingAvailable == 'Yes') {
        advanceBookingAvailable = true;
      } else {
        advanceBookingAvailable = false;
      }
      if (imageArray["restaurantImage"]) {
        imageArray["restaurantImage"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            restaurantImage.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      if (req.body.mobileNumber) {
        var ownerDetailsUpdate = await db.ownerData.findOneAndUpdate(
          {
            restaurants: req.body.restaurantId,
          },
          {
            $set: {
              ownerNumber: req.body.mobileNumber,
            },
          },
          { new: true }
        );
      }

      var restaurantUpdate = await db.restaurant.findOneAndUpdate(
        {
          _id: req.body.restaurantId,
        },
        {
          $set: {
            area: JSON.parse(req.body.areaName),
            state: JSON.parse(req.body.state),
            city: JSON.parse(req.body.city),
            name: req.body.restaurantName,
            advanceBookingAvailable: advanceBookingAvailable,
            image: filePath,
          },
        },
        { new: true }
      );

      if (restaurantUpdate) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Updated successfully",
          restaurantUpdate
        );
      } else {
        sendResponse.to_user(res, 200, null, "ContentId doesn't exists", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  fssaiDetailsUpdate: async (req, res) => {
    try {

      var fssaiDetailsUpdate = await db.fssaiDetails.findOneAndUpdate(
        {
          restaurantId: req.body.restaurantId,
        },
        {
          $set: {
            registrationNumber: req.body.fssaiRegistrationNumber,
            licenseType: req.body.fssaiLicenseType,
            firmName: req.body.fssaiFirmName,
            address: req.body.fssaiAddress,
            expiryDt: req.body.fssaiExpirationDate,
          },
        },
        { new: true }
      );

      if (fssaiDetailsUpdate) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Updated successfully",
          fssaiDetailsUpdate
        );
      } else {
        sendResponse.to_user(res, 200, null, "ContentId doesn't exists", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  ownerAndLocationDetailsUpdate: async (req, res) => {
    try {

      var ownerDetailsUpdate = await db.ownerData.findOneAndUpdate(
        {
          restaurants: req.body.restaurantId,
        },
        {
          $set: {
            ownerName: req.body.managerName,
            ownerNumber: req.body.managerNumber,
            ownerEmail: req.body.managerEmail,
            userType: req.body.ownerOrManagerType,
            isManagerOwnerSame: req.body.isManagerAndTheOwnerTheSame,
            wantToGetUpdatesViaWhatsApp: req.body.wantToGetUpdatesViaWhatsApp,
            whatsAppNumber: req.body.whatsAppNumber
          },
        },
        { new: true }
      );
      if (!ownerDetailsUpdate) {
        var ownerDataDetails = {
          restaurants: req.body.restaurantId,
          ownerName: req.body.managerName,
          ownerNumber: req.body.managerNumber,
          ownerEmail: req.body.managerEmail,
          userType: req.body.ownerOrManagerType,
          isManagerOwnerSame: req.body.isManagerAndTheOwnerTheSame,
          wantToGetUpdatesViaWhatsApp: req.body.wantToGetUpdatesViaWhatsApp,
          whatsAppNumber: req.body.whatsAppNumber
        }

        var ownerDataSuccess = await db.ownerData(ownerDataDetails);
        await ownerDataSuccess.save();

      }

      if (ownerDetailsUpdate) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Updated successfully",
          ownerDetailsUpdate
        );
      } else {
        sendResponse.to_user(res, 200, null, "ContentId doesn't exists", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  GSTINPANDetailsUpdate: async (req, res) => {
    try {
      var j = 0;
      var panDocUpload = [];
      var imageArray = req.files;

      if (imageArray["panDocUpload"]) {
        imageArray["panDocUpload"].forEach((txt) => {
          if (txt["mimetype"] == "text/plain" ||
            txt["mimetype"] ==
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
            txt["mimetype"] == "application/msword" ||
            txt["mimetype"] == "application/pdf") {
            panDocUpload.push({
              text: txt["path"],
              filename: imageArray.panDocUpload[0].originalname,
              fileType: imageArray.panDocUpload[0].mimetype,
            });
            j++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload text,docs,excel,pdf file for text"
            );
          }
        });
      }

      var GSTINPANUpdate = await db.gstPanDetails.findOneAndUpdate(
        {
          ownerId: req.body.ownerId,
        },
        {
          $set: {
            gstCategory: req.body.gstCategory,
            pan: req.body.panNumber,
          },
        },
        { new: true }
      );
      if (GSTINPANUpdate) {
        var fileStorageUpdate = await db.fileStorage.findOneAndUpdate(
          {
            _id: GSTINPANUpdate.fileInfo,
          },
          {
            $set: {
              fileType: panDocUpload[0].fileType,
              fileName: panDocUpload[0].filename,
              filePath: panDocUpload[0].text
            },
          },
          { new: true }
        );
      }
      if (!GSTINPANUpdate) {

        var fileStorageDataValue = {
          // fileCategory: GSTINPANDetailsData.panDocUploadType,
          fileType: panDocUpload[0].fileType,
          fileName: panDocUpload[0].filename,
          filePath: panDocUpload[0].text
        }
        var fileStorageDataSuccess = await db.fileStorage(fileStorageDataValue);
        await fileStorageDataSuccess.save();

        if (fileStorageDataSuccess) {
          var GSTINPANDetailsDataValue = {
            gstCategory: req.body.gstCategory,
            pan: req.body.panNumber,
            ownerId: req.body.ownerId,
            fileInfo: fileStorageDataSuccess._id
          }
          var GSTINPANDetailsDataSuccess = await db.gstPanDetails(GSTINPANDetailsDataValue);
          await GSTINPANDetailsDataSuccess.save();
        }

      }

      if (GSTINPANUpdate) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Updated successfully",
          GSTINPANUpdate
        );
      } else {
        sendResponse.to_user(res, 200, null, "ContentId doesn't exists", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  bankDetailsUpdate: async (req, res) => {
    try {
      var k = 0;
      var bankPassbookUpload = [];
      var imageArray = req.files;
      if (imageArray["bankPassbookUpload"]) {
        imageArray["bankPassbookUpload"].forEach((txt) => {
          if (txt["mimetype"] == "text/plain" ||
            txt["mimetype"] ==
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
            txt["mimetype"] == "application/msword" ||
            txt["mimetype"] == "application/pdf") {
            bankPassbookUpload.push({
              text: txt["path"],
              filename: imageArray.bankPassbookUpload[0].originalname,
              fileType: imageArray.bankPassbookUpload[0].mimetype,
            });
            k++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload text,docs,excel,pdf file for text"
            );
          }
        });
      }
      var bankUpdate = await db.bankDetails.findOneAndUpdate(
        {
          restaurantId: req.body.restaurantId,
        },
        {
          $set: {
            beneficiaryName: req.body.beneficiaryName,
            accountNo: req.body.bankAccountNumber,
            accountType: req.body.selectAccountType,
            ifscCode: req.body.bankIFSCCode,
          },
        },
        { new: true }
      );
      if (bankUpdate) {
        var fileStorageUpdate = await db.fileStorage.findOneAndUpdate(
          {
            _id: bankUpdate.fileInfo,
          },
          {
            $set: {
              fileType: bankPassbookUpload[0].fileType,
              fileName: bankPassbookUpload[0].filename,
              filePath: bankPassbookUpload[0].text
            },
          },
          { new: true }
        );
      }
      if (!bankUpdate) {
        var fileStorageDataValue = {
          // fileCategory: GSTINPANDetailsData.panDocUploadType,
          fileType: bankPassbookUpload[0].fileType,
          fileName: bankPassbookUpload[0].filename,
          filePath: bankPassbookUpload[0].text
        }
        var fileStorageDataSuccess = await db.fileStorage(fileStorageDataValue);
        await fileStorageDataSuccess.save();
        if (fileStorageDataSuccess) {


          var GSTINPANDetailsDataValue = {
            restaurantId: req.body.restaurantId,
            beneficiaryName: req.body.beneficiaryName,
            accountNo: req.body.bankAccountNumber,
            accountType: req.body.selectAccountType,
            ifscCode: req.body.bankIFSCCode,
            fileInfo: fileStorageDataSuccess._id
          }
          var GSTINPANDetailsDataSuccess = await db.bankDetails(GSTINPANDetailsDataValue);
          await GSTINPANDetailsDataSuccess.save();
        }
      }
      if (bankUpdate) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Updated successfully",
          bankUpdate
        );
      } else {
        sendResponse.to_user(res, 200, null, "ContentId doesn't exists", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  assignOrderToRider: async (req, res) => {
    try {
      var locationOrderList = JSON.parse(req.body.locationOrderList)
      var orderLocationList = [];

      if (locationOrderList.length > 0) {
        for (var i = 0; i < locationOrderList.length; i++) {
          //bulk order data insert.

          orderLocationList.push({
            // campaignId: mongoose.Types.ObjectId(campaignsSuccess._id.toString()),

            orderId: locationOrderList[i]._id,
            status: locationOrderList[i].statuses,
          });

          ////rider assign code start
          var orderUpdate = await db.order.findOneAndUpdate(
            {
              _id: locationOrderList[i]._id,
            },
            {
              $set: {
                rider: req.body.riderId,
              },
            },
            { new: true }
          );
        }
        var locationOrderObj = {
          restaurant: locationOrderList[0].restaurant[0],
          deliveryAddress: locationOrderList[0].deliveryAddress,
          riderId: req.body.riderId,
          orderLocationList: orderLocationList
        }
        var locationOrderDataSuccess = await db.bulkOrder(locationOrderObj);
        await locationOrderDataSuccess.save();
      } else {
        var orderUpdate = await db.order.findOneAndUpdate(
          {
            _id: req.body.orderId,
          },
          {
            $set: {
              rider: req.body.riderId,
            },
          },
          { new: true }
        );
      }

      if (orderUpdate) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Updated successfully",
          orderUpdate
        );
      } else {
        sendResponse.to_user(res, 200, null, "ContentId doesn't exists", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getRiderList: async (req, res) => {
    try {
      var filter = {
        status: 1
      };
      var obj = await db.rider.find(filter);
      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          obj
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  newRiderList: async (req, res) => {
    try {
      var filter = {
        $or: [
          {
            status: 0,
          },
          {
            status: 2,
          },
        ],
      };

      var obj = await db.rider.find(filter).populate({
        path: "bankDetails",
        select: [
          "accountNo",
          "accountType",
          "ifscCode",

        ],
      }).populate({
        path: "drivingLicense",
        select: [
          "fileType",
          "fileName",
          "filePath",

        ],
      }).populate({
        path: "location",
        select: [
          "coordinates",

        ],
      });
      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          obj
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },

  auditRider: async (req, res) => {
    try {
      if (req.body.status == 1) {
        var isActive = true;

      } else {
        var isActive = false;

      }
      var auditRiderUpdate = await db.rider.findOneAndUpdate(
        {
          _id: req.body.riderId,
        },
        {
          $set: {
            status: req.body.status,
            isActive: isActive
          },
        },
        { new: true }
      );
      if (auditRiderUpdate) {
        var data = {
          riderId: req.body.riderId,
          title: req.body.title,
          description: req.body.description,
          status: req.body.status,
        };
        var responseAwaitedSave = await db.responseAwaited(data);
        await responseAwaitedSave.save();
      }
      if (responseAwaitedSave) {

        var mailer = nodemailer.createTransport({
          service: "gmail",//mailDbData.typeCode,
          auth: {
            user: "info@twamashrita.com",
            pass: "rfvckszktcemicqo"

          },
        });
        var email = {
          // from: "info@5wh.com",
          from: "Twamashrita Support<" + "info@twamashrita.org"/* mailDbData.emailId */ + ">",
          to: req.body.email,
          subject: "Rider Audit - " + req.body.title,
          text: "Rider",
          html:
            "Dear " +
            req.body.email +
            ",<br><br>" + req.body.description + "<br><br>" +
            "Thanks and Regards,<br>Twamashrita Food.",
        };
        mailer.sendMail(email, function (err) {
          if (err) {
            sendResponse.to_user(
              res,
              400,
              err,
              "Rider Audit Successfully but email not sending bocz incorrect email."
            );
            // return;
          } else {
            console.log(res);
            sendResponse.to_user(
              res,
              200,
              null,
              "Audited",
              auditRiderUpdate
            );
          }
        });
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getRiderDetailsById: async (req, res) => {
    try {
      var riderDetailsData = await db.rider.findOne({ _id: req.query.riderId }).populate({
        path: "bankDetails",
        select: [
          "accountNo",
          "accountType",
          "ifscCode",
        ],
      }).populate({
        path: "drivingLicense",
        select: [
          "fileType",
          "fileName",
          "filePath",
        ],
      });
      if (riderDetailsData != "") {
        sendResponse.to_user(res, 200, null, "Successfully", riderDetailsData._doc);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getRestaurantEarning: async (req, res) => {
    try {
      var filter = {
        restaurant: req.query.restaurantId,
        // status: req.query.status,
      };

      var obj = await db.order.find(filter).populate({
        path: "restaurant",
        select: [
          "name",
          "description",
          "image",
          "area",
          "address",
          "deliveryCharges",
          "reviewData",
          "username",
        ],
      }).populate({
        path: "orderItem",
        select: [
          "title",
          "description",
          "price",
          "image",
          "index",
          "isActive",
          "thaliFood",
          "preparationTime",
          "dicountedPrice",
          "quantity"
        ],
      }).populate({
        path: "user",
        select: [
          "name",
          "email",
          "role",
          "phone",
          "isActive"

        ],
      }).populate({
        path: "deliveryAddress",
        select: [
          "details",
          "deliveryAddress"
        ],
      });

      for await (const file of obj) {
        var TwamashritaServiceFee = (23 * Number(file._doc.paidAmount) / 100);

        file._doc["twamashritaServiceFee"] = TwamashritaServiceFee.toFixed(2);
        file._doc["netPayout"] = (Number(file._doc.paidAmount) - Number(TwamashritaServiceFee)).toFixed(2);


      }

      // for (var i = 0; i < obj.length; i++) {
      //   for (var j = 0; j < obj[i].address.length; j++) {
      //     var addressName = await db.address.findOne({
      //       _id: obj[i].address[j],
      //     });
      //     if (addressName) {
      //       var addressId = addressName._id;
      //       var deliveryAddress = addressName.deliveryAddress;
      //       var label = addressName.label;
      //       var selected = addressName.selected;
      //       obj[i].address[j] = [addressId, deliveryAddress, label, selected];
      //     }
      //   }
      // }
      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          obj
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  addServiceFee: async (req, res) => {
    try {

      var findserviceFeeDetails = await db.serviceFee.findOne({ serviceType: req.body.serviceType, isActive: true })
      if (findserviceFeeDetails) {
        var serviceFeeUpdateData = {
          isActive: false,
        }
        var userUserRoleUpdateSuccess = await db.serviceFee.findByIdAndUpdate({ _id: findserviceFeeDetails._id }, serviceFeeUpdateData, {
          new: true,
        });

      }
      var data = {
        serviceType: req.body.serviceType,
        operator: req.body.operator,
        description: req.body.description,
        feePercentage: req.body.feePercentage,
        effectiveStartDate: req.body.effectiveStartDate,
        effectiveEndDate: req.body.effectiveEndDate,
        isActive: true,
      };
      var serviceFee = new db.serviceFee(data);
      await serviceFee.save();
      if (serviceFee) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          serviceFee
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", serviceFee);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },

  getServiceFee: async (req, res) => {
    try {
      var obj = await db.serviceFee.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  findServiceFee: async (req, res) => {
    try {
      var findServiceFee = await db.serviceFee.findById({ _id: req.query.Id });
      if (findServiceFee) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Recipes detail get successfully",
          findServiceFee
        );
      } else {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Recipes Not Found from this Id",
          null
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateServiceFee: async (req, res) => {
    try {
      const filter = { _id: req.body.Id };
      const update = {
        operator: req.body.operator,
        description: req.body.description,
        serviceType: req.body.serviceType,
        feePercentage: req.body.feePercentage,
        effectiveStartDate: req.body.effectiveStartDate,
        effectiveEndDate: req.body.effectiveEndDate,
      };
      var success = await db.serviceFee.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Recipes not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          " Recipes updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getItemDetails: async (req, res) => {
    try {
      var findFromItemDetails = await db.itemCategories.findOne({ itemId: req.body.itemId }).populate({
        path: "categoryId",
        select: [
          "title",
          "index",
          "isActive",
        ],
      }).populate({
        path: "subCategoryId",
        select: [
          "title",
          "index",
          "isActive",
        ],
      }).populate({
        path: "itemId",
        select: [
          "title",
          "totalAveargeReview",
          "restaurantId",
          "description",
          "image",
          "index",
          "isActive",
          "price",
          "typeOfFood",
        ],
      });


      if (findFromItemDetails != "") {
        sendResponse.to_user(res, 200, null, "get successfully", findFromItemDetails);

      } else {
        sendResponse.to_user(res, 200, null, "No Data available", findFromItemDetails);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getRestaurantApproveList: async (req, res) => {
    try {
      var filter = {
        status: 1,
      };
      var restaurantFind = await db.restaurant.find(filter);
      // let date = new Date();

      // let hours = date.getHours();
      // let minutes = date.getMinutes();

      // // Check whether AM or PM
      // let newformat = hours >= 12 ? 'PM' : 'AM';

      // // Find current hour in AM-PM Format
      // hours = hours % 12;

      // // To display "0" as "12"
      // hours = hours ? hours : 12;
      // minutes = minutes < 10 ? '0' + minutes : minutes;

      // var finalDateValue = hours + ':' + minutes + ' ' + newformat;
      // var hour = hours;

      // var finalDate = new Date().getMonth()+'/'+new Date().getDate()+'/'+new Date().getFullYear();
      // // ////////////////////////////
      //  var SyatemCurrentTime = new Date(finalDate+' '+ finalDateValue);
      // // var timeEnd = new Date("01/01/2007 " + "10:30 PM");

      // // var diff = (timeEnd - timeStart) / 60000; //dividing by seconds and milliseconds

      // // var minutes = diff % 60;
      // // var hours = (diff - minutes) / 60;
      // // ////////////////////////////////////////////////

      // for await (const file of restaurantFind) {
      //   var openTimeInrest = new Date(finalDate+' ' + file["openTime"]);//file["openTime"].slice(0, 2);
      //   if (SyatemCurrentTime/60000 > openTimeInrest/60000) {
      //     file._doc["restaurantOpenFlag"] = 1;

      //   } else {
      //     file._doc["restaurantOpenFlag"] = 0;

      //   }


      // }

      if (restaurantFind != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          restaurantFind
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getItemListForPerticularRestaurant: async (req, res) => {
    try {

      if (req.body.type == 'Sub-Category') {
        var getItemFind = await db.item.find({ restaurantId: req.body.restaurantId });
        var itemListId = [];
        for (var i = 0; i < getItemFind.length; i++) {
          itemListId.push(getItemFind[i]._id)
        }
        var findFromItemCategoryList = await db.itemCategories.find({ subCategoryId: req.body.subCategoryId, itemId: { $in: itemListId } }).populate({
          path: "categoryId",
          select: [
            "title",
            "index",
            "isActive",
          ],
        }).populate({
          path: "subCategoryId",
          select: [
            "title",
            "index",
            "isActive",
          ],
        }).populate({
          path: "itemId",
          select: [
            "title",
            "totalAveargeReview",
            "restaurantId",
            "description",
            "image",
            "index",
            "isActive",
            "price",
            "typeOfFood",
          ],
        });
      } else {

        if (req.body.typeOfFood == 'Veg' || req.body.typeOfFood == 'Non-Veg') {
          var filter = {
            "typeOfFood": req.body.typeOfFood,
            "restaurantId": req.body.restaurantId,
            $or: [
              {
                "title": {
                  "$regex": req.body.searchKeyword,
                  "$options": "i"
                }
              },
              {
                "description": {
                  "$regex": req.body.searchKeyword,
                  "$options": "i"
                }
              },
            ]
          };
        } else {
          var filter = {
            "restaurantId": req.body.restaurantId,
            $or: [
              {
                "title": {
                  "$regex": req.body.searchKeyword,
                  "$options": "i"
                }
              },
              {
                "description": {
                  "$regex": req.body.searchKeyword,
                  "$options": "i"
                }
              },
            ]
          };
        }

        var getItemFind = await db.item.find(filter);
        var itemListId = [];
        for (var i = 0; i < getItemFind.length; i++) {
          itemListId.push(getItemFind[i]._id)
        }
        // var obj_ids = itemListId.map(function(_id) { return ObjectId(_id); });
        // var findFromItemCategoryList = await db.itemCategories.find({ itemId: { $in: itemListId } })
        var findFromItemCategoryList = await db.itemCategories.find({ itemId: { $in: itemListId } }).populate({
          path: "categoryId",
          select: [
            "title",
            "index",
            "isActive",
          ],
        }).populate({
          path: "subCategoryId",
          select: [
            "title",
            "index",
            "isActive",
          ],
        }).populate({
          path: "itemId",
          select: [
            "title",
            "totalAveargeReview",
            "restaurantId",
            "description",
            "image",
            "index",
            "isActive",
            "price",
            "typeOfFood",
            "createdAt",
          ],
        });
      }

      var SubCategoryLst = [];
      if (findFromItemCategoryList.length > 0 && req.body.searchKeyword == '') {

        var finalSubcategoryList = [];
        for (var p = 0; p < findFromItemCategoryList.length; p++) {
          if (findFromItemCategoryList[p].subCategoryId) {
            if (p == 0) {
              finalSubcategoryList.push(findFromItemCategoryList[p].subCategoryId)

            }
            var categoryFilter = loadDashItemFilter.filter(finalSubcategoryList, x => x._id === findFromItemCategoryList[p].subCategoryId._id);
          }

          if (categoryFilter == 0) {
            finalSubcategoryList.push(findFromItemCategoryList[p].subCategoryId)
          }
        }


      } else {
        var getItemFind = await db.item.find({ "restaurantId": req.body.restaurantId });
        var itemListId = [];
        for (var i = 0; i < getItemFind.length; i++) {
          itemListId.push(getItemFind[i]._id)
        }
        var subCategoryList = await db.itemCategories.find({ itemId: { $in: itemListId } }).populate({
          path: "subCategoryId",
          select: [
            "title",
            "index",
            "isActive",
          ],
        });

        var finalSubcategoryList = [];
        for (var p = 0; p < subCategoryList.length; p++) {
          if (subCategoryList[p].subCategoryId) {
            if (p == 0) {
              finalSubcategoryList.push(subCategoryList[p].subCategoryId)

            }
            var categoryFilter = loadDashItemFilter.filter(finalSubcategoryList, x => x._id === subCategoryList[p].subCategoryId._id);
          }

          if (categoryFilter == 0) {
            finalSubcategoryList.push(subCategoryList[p].subCategoryId)
          }
        }


      }

      if (findFromItemCategoryList != "") {
        sendResponse.to_user(res, 200, null, "get successfully", {
          itemDetils: findFromItemCategoryList,
          subCategoryList: finalSubcategoryList,
        });

      } else {
        sendResponse.to_user(res, 200, null, "No Data available", {
          itemDetils: findFromItemCategoryList,
          subCategoryList: SubCategoryLst,
        });
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getSameLocationOrderFind: async (req, res) => {
    try {
      var orderDetails = req.body.orderDetails;
      var adressIdList = [];
      var addressIdFind = await db.address.find({ deliveryAddress: orderDetails.deliveryAddress.deliveryAddress });
      for (var i = 0; i < addressIdFind.length; i++) {
        adressIdList.push(addressIdFind[i]._id);
      }
      var getOrderList = await db.order.find({ "deliveryAddress": { $in: adressIdList } });
      if (getOrderList.length > 0) {
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          getOrderList
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", getOrderList);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  newBulkFoodList: async (req, res) => {
    try {
      var filter = {
        typeOfRestaurant: { $in: req.query.restaurantId },
        // restaurantId: req.query.restaurantId
        status: 0,
      };

      var obj = await db.bulkFood.find(filter).populate({
        path: "userId",
        select: [
          "name",
          "email",
          "phone",

        ],
      });
      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          obj
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  advanceBookingUpdate: async (req, res) => {
    try {
      const filter = { _id: req.body.bulkMenuId };
      bulkMenuList = JSON.parse(req.body.bulkMenuList);
      var priceBidding = [];

      for (var i = 0; i < bulkMenuList.length; i++) {

        priceBidding.push({
          bulkMenuId: bulkMenuList[i]._id,
          restaurantId: req.body.restaurantId,
          price: bulkMenuList[i].price
        })
      }

      var findBulkFoodList = await db.bulkFood.findById(filter);
      if (findBulkFoodList) {
        for (var i = 0; i < findBulkFoodList.priceBidding.length; i++) {
          priceBidding.push(findBulkFoodList.priceBidding[i]._doc)
        }
      }

      var bulkFoodUpdateSuccess = await db.bulkFood.findByIdAndUpdate(filter, { priceBidding: priceBidding }, {
        new: true,
      });

      if (!bulkFoodUpdateSuccess) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Not Found With Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Updated",
          bulkFoodUpdateSuccess
        );
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong", null);
    }
  },
  allOrderHistoryForDashBoard: async (req, res) => {
    try {
      var filterType = req.body.filterType
      var today = new Date();

      if (filterType == 'toDay') {
        var dateFilter = {
          createdAt: { $gte: new Date() }
        }
      } else if (filterType == 'Custom') {
        var dateFilter = {
          createdAt: { $gte: new Date(req.body.startDate), $lte: new Date(req.body.endDate) },
        }
      } else if (filterType == 'Week') {
        var dateValueFormatGet = formatDate(new Date(), filterType)
        var dateFilter = {
          createdAt: { $gte: new Date(dateValueFormatGet) },
        }
      } else if (filterType == 'Month') {
        var dateValueFormatGet = formatDate(new Date(), filterType)
        var dateFilter = {
          createdAt: { $gte: new Date(dateValueFormatGet) },
        }
      } else if (filterType == 'Quarterly') {
        var dateValueFormatGet = formatDate(new Date(), filterType)
        var dateFilter = {
          createdAt: { $gte: new Date(dateValueFormatGet) },
        }
      } else if (filterType == 'Biannual') {
        var dateValueFormatGet = formatDate(new Date(), filterType)
        var dateFilter = {
          createdAt: { $gte: new Date(dateValueFormatGet) },
        }
      }

      var obj = await db.order.find(dateFilter).populate({
        path: "restaurant",
        select: [
          "name",
          "description",
          "image",
          "area",
          "address",
          "deliveryCharges",
          "reviewData",
          "username",
        ],
      }).populate({
        path: "orderItem",
        select: [
          "title",
          "description",
          "price",
          "image",
          "index",
          "isActive",
          "preparationTime",
          "thaliFood",
          "preparationTime",
          "quantity"
        ],
      }).populate({
        path: "user",
        select: [
          "name",
          "email",
          "role",
          "phone",
          "isActive"

        ],
      }).populate({
        path: "deliveryAddress",
        select: [
          "details",
          "deliveryAddress"
        ],
      }).populate({
        path: "rider",
        select: [
          "name",
          "phone",
          "email",
          "image"
        ],
      });
      var allOrder = obj;
      var newOrder = []
      var deliveredOrder = []
      var cancelOrder = []
      var pendingToDeliveredOrder = []

      function formatDate(date, filterType) {
        var d = new Date(date)

        if (filterType == "Week") {
          month = "" + (d.getMonth() + 1),
            day = "" + d.getDate() - 7,
            year = d.getFullYear();
        } else if (filterType == "Month") {
          month = "" + (d.getMonth()),
            day = "" + d.getDate(),
            year = d.getFullYear();
        } else if (filterType == 'Quarterly') {
          if (d.getMonth() < 3) {
            day = "" + d.getDate(),
              month = "" + (d.getMonth() + 5),
              year = d.getFullYear() - 1;
          } else {
            day = "" + d.getDate(),
              month = "" + (d.getMonth() - 2),
              year = d.getFullYear();
          }
        } else if (filterType == 'Biannual') {
          if (d.getMonth() < 6) {
            day = "" + d.getDate(),
              month = "" + (d.getMonth() + 6),
              year = d.getFullYear() - 1;
          } else {
            day = "" + d.getDate(),
              month = "" + (d.getMonth() - 5),
              year = d.getFullYear();
          }
        } else {
          month = "" + (d.getMonth() + 1),
            day = "" + d.getDate(),
            year = d.getFullYear();
        }



        if (month.length < 2) month = "0" + month;
        if (day.length < 2) day = "0" + day;

        return [year, month, day].join("-");
      }

      if (obj != "") {
        for (var p = 0; p < obj.length; p++) {
          for (var k = 0; k < obj[p].statuses.length; k++) {
            if (obj[p].statuses[k].status == 1) {//New Order
              newOrder.push(obj[p]);
            } else if (obj[p].statuses[k].status == 7) {//Delivered
              deliveredOrder.push(obj[p]);

            } else if (obj[p].statuses[k].status == 9) {//Cancel Order
              cancelOrder.push(obj[p]);

            } else if (obj[p].statuses[k].status > 1 && obj[p].statuses[k].status < 7) {//Pending to delivered
              pendingToDeliveredOrder.push(obj[p]);

            }
          }
        }
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          {
            orderDetails: {
              allOrder: allOrder,
              newOrder: newOrder,
              deliveredOrder: deliveredOrder,
              cancelOrder: cancelOrder,
              pendingToDeliveredOrder: pendingToDeliveredOrder,

              // profilePic: userData.profilePic,
            },
          }
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", allOrder);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  restaurantDetailsForDashBoard: async (req, res) => {
    try {
      var filterType = req.body.filterType
      var today = new Date();

      if (filterType == 'toDay') {
        var dateFilter = {
          createdAt: { $gte: new Date() }
        }
      } else if (filterType == 'Custom') {
        var dateFilter = {
          createdAt: { $gte: new Date(req.body.startDate), $lte: new Date(req.body.endDate) },
        }
      } else if (filterType == 'Week') {
        var dateValueFormatGet = formatDate(new Date(), filterType)
        var dateFilter = {
          createdAt: { $gte: new Date(dateValueFormatGet) },
        }
      } else if (filterType == 'Month') {
        var dateValueFormatGet = formatDate(new Date(), filterType)
        var dateFilter = {
          createdAt: { $gte: new Date(dateValueFormatGet) },
        }
      } else if (filterType == 'Quarterly') {
        var dateValueFormatGet = formatDate(new Date(), filterType)
        var dateFilter = {
          createdAt: { $gte: new Date(dateValueFormatGet) },
        }
      } else if (filterType == 'Biannual') {
        var dateValueFormatGet = formatDate(new Date(), filterType)
        var dateFilter = {
          createdAt: { $gte: new Date(dateValueFormatGet) },
        }
      }

      var obj = await db.restaurant.find(dateFilter);
      var allRestaurant = obj;
      var newRestaurant = []
      var approveRestaurant = []
      var rejectRestaurant = []
      var todayActiveRestaurant = []
      var todayInActiveRestaurant = []
      var userList = await db.user.find(dateFilter);
      function formatDate(date, filterType) {
        var d = new Date(date)

        if (filterType == "Week") {
          month = "" + (d.getMonth() + 1),
            day = "" + d.getDate() - 7,
            year = d.getFullYear();
        } else if (filterType == "Month") {
          month = "" + (d.getMonth()),
            day = "" + d.getDate(),
            year = d.getFullYear();
        } else if (filterType == 'Quarterly') {
          if (d.getMonth() < 3) {
            day = "" + d.getDate(),
              month = "" + (d.getMonth() + 5),
              year = d.getFullYear() - 1;
          } else {
            day = "" + d.getDate(),
              month = "" + (d.getMonth() - 2),
              year = d.getFullYear();
          }
        } else if (filterType == 'Biannual') {
          if (d.getMonth() < 6) {
            day = "" + d.getDate(),
              month = "" + (d.getMonth() + 6),
              year = d.getFullYear() - 1;
          } else {
            day = "" + d.getDate(),
              month = "" + (d.getMonth() - 5),
              year = d.getFullYear();
          }
        } else {
          month = "" + (d.getMonth() + 1),
            day = "" + d.getDate(),
            year = d.getFullYear();
        }



        if (month.length < 2) month = "0" + month;
        if (day.length < 2) day = "0" + day;

        return [year, month, day].join("-");
      }

      if (obj != "") {
        for (var p = 0; p < obj.length; p++) {
          if (obj[p].status == 0 && obj[p].isActive == false) {//New Restaurant
            newRestaurant.push(obj[p]);
          }
          if (obj[p].status == 1) {//Approve restaurant
            approveRestaurant.push(obj[p]);

          }
          if (obj[p].status == 2 && obj[p].isActive == false) {//Reject Restaurant
            rejectRestaurant.push(obj[p]);

          }
          if (obj[p].status == 1 && obj[p].isActive == true) {//Todays Active Restaurant
            todayActiveRestaurant.push(obj[p]);

          }
          if (obj[p].status == 1 && obj[p].isActive == false) {//Todays InActive Restaurant
            todayInActiveRestaurant.push(obj[p]);

          }

        }
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          {
            restaurantDetails: {
              allRestaurant: allRestaurant,
              newRestaurant: newRestaurant,
              approveRestaurant: approveRestaurant,
              rejectRestaurant: rejectRestaurant,
              todayActiveRestaurant: todayActiveRestaurant,
              todayInActiveRestaurant: todayInActiveRestaurant,
              userList: userList,
              // profilePic: userData.profilePic,
            },
          }
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", allRestaurant);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  riderDetailsForDashBoard: async (req, res) => {
    try {
      var filterType = req.body.filterType
      var today = new Date();

      if (filterType == 'toDay') {
        var dateFilter = {
          createdAt: { $gte: new Date() }
        }
      } else if (filterType == 'Custom') {
        var dateFilter = {
          createdAt: { $gte: new Date(req.body.startDate), $lte: new Date(req.body.endDate) },
        }
      } else if (filterType == 'Week') {
        var dateValueFormatGet = formatDate(new Date(), filterType)
        var dateFilter = {
          createdAt: { $gte: new Date(dateValueFormatGet) },
        }
      } else if (filterType == 'Month') {
        var dateValueFormatGet = formatDate(new Date(), filterType)
        var dateFilter = {
          createdAt: { $gte: new Date(dateValueFormatGet) },
        }
      } else if (filterType == 'Quarterly') {
        var dateValueFormatGet = formatDate(new Date(), filterType)
        var dateFilter = {
          createdAt: { $gte: new Date(dateValueFormatGet) },
        }
      } else if (filterType == 'Biannual') {
        var dateValueFormatGet = formatDate(new Date(), filterType)
        var dateFilter = {
          createdAt: { $gte: new Date(dateValueFormatGet) },
        }
      }

      var obj = await db.rider.find(dateFilter);
      var allRider = obj;
      var newRider = []
      var approveRider = []
      var rejectRider = []
      var todayActiveRider = []
      var todayInActiveRider = []
      function formatDate(date, filterType) {
        var d = new Date(date)

        if (filterType == "Week") {
          month = "" + (d.getMonth() + 1),
            day = "" + d.getDate() - 7,
            year = d.getFullYear();
        } else if (filterType == "Month") {
          month = "" + (d.getMonth()),
            day = "" + d.getDate(),
            year = d.getFullYear();
        } else if (filterType == 'Quarterly') {
          if (d.getMonth() < 3) {
            day = "" + d.getDate(),
              month = "" + (d.getMonth() + 5),
              year = d.getFullYear() - 1;
          } else {
            day = "" + d.getDate(),
              month = "" + (d.getMonth() - 2),
              year = d.getFullYear();
          }
        } else if (filterType == 'Biannual') {
          if (d.getMonth() < 6) {
            day = "" + d.getDate(),
              month = "" + (d.getMonth() + 6),
              year = d.getFullYear() - 1;
          } else {
            day = "" + d.getDate(),
              month = "" + (d.getMonth() - 5),
              year = d.getFullYear();
          }
        } else {
          month = "" + (d.getMonth() + 1),
            day = "" + d.getDate(),
            year = d.getFullYear();
        }



        if (month.length < 2) month = "0" + month;
        if (day.length < 2) day = "0" + day;

        return [year, month, day].join("-");
      }

      if (obj != "") {
        for (var p = 0; p < obj.length; p++) {
          if (obj[p].status == 0 && obj[p].isActive == false) {//New Restaurant
            newRider.push(obj[p]);
          }
          if (obj[p].status == 1) {//Approve restaurant
            approveRider.push(obj[p]);

          }
          if (obj[p].status == 2 && obj[p].isActive == false) {//Reject Restaurant
            rejectRider.push(obj[p]);

          }
          if (obj[p].status == 1 && obj[p].isActive == true) {//Todays Active Restaurant
            todayActiveRider.push(obj[p]);

          }
          if (obj[p].status == 1 && obj[p].isActive == false) {//Todays InActive Restaurant
            todayInActiveRider.push(obj[p]);

          }

        }
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          {
            riderDetails: {
              allRider: allRider,
              newRider: newRider,
              approveRider: approveRider,
              rejectRider: rejectRider,
              todayActiveRider: todayActiveRider,
              todayInActiveRider: todayInActiveRider,
            },
          }
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", allRider);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  couponApplicationRule: async (req, res) => {
    try {
      var data = {
        rule: req.body.rule,
        value: req.body.value,

      };
      var couponApplicationRule = new db.couponApplicationRule(data);
      await couponApplicationRule.save();
      if (couponApplicationRule) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          couponApplicationRule
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", couponApplicationRule);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  couponValidation: async (req, res) => {
    try {
      var data = {
        rule: req.body.rule,
        option: req.body.option,
        operator: req.body.operator,
      };
      var couponValidation = new db.couponValidation(data);
      await couponValidation.save();
      if (couponValidation) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          couponValidation
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", couponValidation);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getCouponValidationList: async (req, res) => {
    try {
      var obj = await db.couponValidation.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getCouponValidationDetails: async (req, res) => {
    try {
      var couponData = await db.couponValidation.findById({ _id: req.query.couponValidationId })
      if (couponData != "") {
        sendResponse.to_user(res, 200, null, "Successfully", couponData._doc);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  updateCouponValidation: async (req, res) => {
    try {
      const filter = { _id: req.body.couponValidationId };
      const update = {
        rule: req.body.rule,
        option: req.body.option,
        oparator: req.body.oparator,
      };
      var success = await db.couponValidation.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Coupon not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Coupon updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getCouponApplicationList: async (req, res) => {
    try {
      var obj = await db.couponApplicationRule.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getCouponApplicationDetails: async (req, res) => {
    try {
      var couponData = await db.couponApplicationRule.findById({ _id: req.query.couponApplicationId })
      if (couponData != "") {
        sendResponse.to_user(res, 200, null, "Successfully", couponData._doc);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  updateCouponApplication: async (req, res) => {
    try {
      const filter = { _id: req.body.couponApplicationId };
      const update = {
        rule: req.body.rule,
        value: req.body.value,

      };
      var success = await db.couponApplicationRule.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Coupon not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Coupon updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addCouponCode: async (req, res) => {
    try {
      var data = {
        typeOfCoupon: req.body.typeOfCoupon,
        validation: req.body.validation,
        application: req.body.application,
        isActive: req.body.isActive,
        discount: req.body.discount,
        description: req.body.description,
      };
      var couponCodeRule = new db.couponCode(data);
      await couponCodeRule.save();
      if (couponCodeRule) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          couponCodeRule
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", couponCodeRule);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getcouponCodeIdList: async (req, res) => {
    try {
      var couponCodeData = await db.couponCode.find({})
      if (couponCodeData != "") {
        sendResponse.to_user(res, 200, null, "Successfully", couponCodeData);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addcouponGroup: async (req, res) => {
    try {
      var data = {
        code: req.body.code,
        isActive: req.body.isActive,
        couponGroupId: req.body.couponGroupId,
        isConsumed: req.body.isConsumed,

      };
      var couponGroupRule = new db.couponGroup(data);
      await couponGroupRule.save();
      if (couponGroupRule) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          couponGroupRule
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", couponGroupRule);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  sendEmail: async (req, res) => {
    try {
      var name = 'kishor swain';
      var emailId = 'rajarajaindia48@gmail.com';
      var message = 'Raj Kishor raja testing.';
      var mailer = nodemailer.createTransport({
        service: "gmail",//mailDbData.typeCode,
        auth: {
          user: "info@twamashrita.com",
          pass: "rfvckszktcemicqo"

        },
      });
      var email = {
        // from: "info@5wh.com",
        from: "Twamashrita Support<" + "rajarajaindia48@gmail.com"/* mailDbData.emailId */ + ">",
        to: 'info@twamashrita.com',
        subject: "Contact Form",
        text: "Contact Form",
        html:
          "From : " + emailId + ",<br><br>" +
          "Customer Name : " + name + ",<br>" +
          "Customer Message : " + message + ",<br>" +
          "<br>Thanks and Regards,<br>Twamashrita Food.",
      };
      mailer.sendMail(email, function (err) {
        if (err) {
          sendResponse.to_user(
            res,
            400,
            err,
            "incorrect email."
          );
          // return;
        } else {
          console.log(res);
          // sendResponse.to_user(
          //   res,
          //   200,
          //   null,
          //   "OTP Sent to Your Email Id",
          //   combined
          // );
          sendResponse.to_user(
            res,
            200,
            null,
            combined,
            "OTP Sent to Your Email Id"
          );
        }
      });

    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  kmlToPolygons: async (req, res) => {

    try {
      var DocUpload = [];
      var imageArray = req.files;

      var j = 0;
      if (imageArray["DocUpload"]) {
        imageArray["DocUpload"].forEach((txt) => {
          if (txt["mimetype"] == "text/xml") {
            DocUpload.push({
              text: txt["path"],
              filename: imageArray.DocUpload[0].originalname,
              fileType: imageArray.DocUpload[0].mimetype,
            });
            j++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload text,docs,excel,pdf file for text"
            );
          }
        });
      }
      if (DocUpload[0]) {


        const kml = fs.readFileSync(DocUpload[0].text, 'utf8');

        const result = await parser.parseStringPromise(kml);
        const placemarks = result.kml.Document[0].Placemark;
        const polygonsInfo = placemarks.map((placemark) => {
          const name = placemark.name[0];
          const [namePart, region] = name.split(' ');
          // const lookat = placemark.LookAt[0];
          // const lat = parseFloat(lookat.latitude[0]);
          // const lon = parseFloat(lookat.longitude[0]);

          const coordinatesText = placemark.Polygon[0].outerBoundaryIs[0].LinearRing[0].coordinates[0].trim();
          const coordinates = coordinatesText.split(',0');
          const polygon = coordinates.map((coordinate) => {
            const [polygonLon, polygonLat] = coordinate.split(',').map(Number);
            return { Lat: polygonLat, Lng: polygonLon };
          });

          return {
            name: namePart,
            // lat,
            // lon,
            region,
            polygon,
          };
        });
        if (polygonsInfo) {
          sendResponse.to_user(
            res,
            200,
            null,
            "Submitted",
            polygonsInfo
          );
        } else {
          sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", polygonsInfo);
        }
        // return JSON.stringify(polygonsInfo, null, 2);
      }
    } catch (err) {
      console.error(err);
    }
  },

  // // Example usage
  // const kmlFilePath = './Polygon.kml';
  // kmlToPolygons(kmlFilePath).then((result) => {
  //   console.log(result);
  //   fs.writeFileSync('regions.json', result);
  // });
  deliveryZone: async (req, res) => {
    try {
      var DocUpload = [];
      var imageArray = req.files;

      var j = 0;
      if (imageArray["DocUpload"]) {
        imageArray["DocUpload"].forEach((txt) => {
          if (txt["mimetype"] == "text/xml") {
            DocUpload.push({
              text: txt["path"],
              filename: imageArray.DocUpload[0].originalname,
              fileType: imageArray.DocUpload[0].mimetype,
            });
            j++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload text,docs,excel,pdf file for text"
            );
          }
        });
      }

      var data = {
        deliveryZoneName: req.body.deliveryZoneName,
        deliveryZoneLatiLong: req.body.deliveryZoneLatiLong,
        zoneIsActive: req.body.zoneIsActive,
        deliveryZoneFiles: DocUpload[0].text
      };
      var deliveryZone = new db.deliveryZone(data);
      await deliveryZone.save();
      if (deliveryZone) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          deliveryZone
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", deliveryZone);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getAlldeliveryZone: async (req, res) => {
    try {
      var deliveryZone = await db.deliveryZone.find({})
      if (deliveryZone != "") {
        sendResponse.to_user(res, 200, null, "Successfully", deliveryZone);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", deliveryZone);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  updateDeliveryZone: async (req, res) => {
    try {
      const filter = { _id: req.body.Id };
      const update = {
        deliveryZoneName: req.body.editdeliveryZoneName,
        deliveryZoneLatiLong: req.body.editdeliveryZoneLatiLong,
        zoneIsActive: req.body.editzoneIsActive,

      };
      var success = await db.deliveryZone.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Delivery Zone not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Updated",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addVisionMission: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var data = {
        title: req.body.title,
        type: req.body.type,
        description: req.body.description,
        uploadImages: filePath,
        isActive: 1,
      };
      var visionMission = new db.visionMission(data);
      await visionMission.save();
      if (visionMission) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          visionMission
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", visionMission);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getVisionMission: async (req, res) => {
    try {
      var obj = await db.visionMission.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateVisionMission: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      const filter = { _id: req.body.visionMissionId };
      const update = {
        title: req.body.title,
        type: req.body.type,
        description: req.body.description,
        uploadImages: filePath,
        isActive: 1,
      };
      var success = await db.visionMission.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "visionMission not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getContactUsList: async (req, res) => {
    try {
      var obj = await db.contact_us.find({}).sort({ "createdAt": -1 });;
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  addEBook: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var data = {
        title: req.body.title,
        price: req.body.price,
        description: req.body.description,
        profilePicture: filePath,
        status: 1,
      };
      var eBooks = new db.eBook(data);
      await eBooks.save();
      if (eBooks) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          eBooks
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", eBooks);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getEBook: async (req, res) => {
    try {
      var obj = await db.eBook.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  findEBook: async (req, res) => {
    try {
      var findeBook = await db.eBook.findById({ _id: req.query.Id });
      if (findeBook) {
        sendResponse.to_user(
          res,
          200,
          null,
          "eBook detail get successfully",
          findeBook
        );
      } else {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Recipes Not Found from this Id",
          null
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateEBook: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      const filter = { _id: req.body.eBookId };
      const update = {
        title: req.body.title,
        price: req.body.price,
        description: req.body.description,
        profilePicture: filePath,
        status: 1,
      };
      var success = await db.eBook.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "eBook not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "eBook updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  deleteEBook: async (req, res) => {
    try {
      var success = await db.eBook.findByIdAndRemove(req.params.id);
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "eBook not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "eBook Deleted Successfully",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getNakhyatra: async (req, res) => {
    try {
      var obj = await db.Nakhyatra.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  addNakhyatra: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var data = {
        title: req.body.title,
        description: req.body.description,
        uploadImages: filePath,
        isActive: 1,
      };
      var Nakhyatra = new db.Nakhyatra(data);
      await Nakhyatra.save();
      if (Nakhyatra) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          Nakhyatra
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", Nakhyatra);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateNakhyatra: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      const filter = { _id: req.body.nakhyatraId };
      const update = {
        title: req.body.title,
        description: req.body.description,
        uploadImages: filePath,
        isActive: 1,
      };
      var success = await db.Nakhyatra.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "visionMission not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addRasi: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var data = {
        title: req.body.title,
        fromDate: req.body.fromDate,
        toDate: req.body.toDate,
        description: req.body.description,
        nakhyatraId: req.body.nakhyatraId.split(','),
        profilePicture: filePath,
        status: 1,
      };
      var rasi = new db.rasi(data);
      await rasi.save();
      if (rasi) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          rasi
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", rasi);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getRasi: async (req, res) => {
    try {
      var obj = await db.rasi.find({}).populate({
        path: "nakhyatraId",
        select: [
          "title",
          "uploadImages",
          "description",
        ],
      });
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },

  updateRasi: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      const filter = { _id: req.body.rasiId };
      const update = {
        title: req.body.title,
        fromDate: req.body.fromDate,
        toDate: req.body.toDate,
        description: req.body.description,
        nakhyatraId: req.body.nakhyatraId.split(','),
        profilePicture: filePath,
      };
      var success = await db.rasi.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "rasi not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "rasi updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  findRasi: async (req, res) => {
    try {
      var obj = await db.rasi.find({ status: req.query.status }).populate({
        path: "nakhyatraId",
        select: [
          "title",
          "uploadImages",
          "description",
        ],
      });
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getAppointment: async (req, res) => {
    try {
      var obj = await db.appointment.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateAppointment: async (req, res) => {
    try {

      const filter = { _id: req.body.appointmentId };
      const update = {
        name: req.body.fullName,
        email: req.body.emailId,
        phone: req.body.mobileNo,
        appointmentDate: req.body.appointmentDate,
        language: req.body.language,
        appointmentTime: req.body.slotTime,
        status: 1,

      };
      var success = await db.appointment.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "appointment not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "appointment updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addGallery: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var data = {
        title: req.body.title,
        galleryType: req.body.galleryType,
        description: req.body.description,
        uploadImages: filePath,
        isPublished: req.body.isPublished,
      };
      var gallery = new db.gallery(data);
      await gallery.save();
      if (gallery) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          gallery
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", gallery);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getGallery: async (req, res) => {
    try {
      var obj = await db.gallery.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateGallery: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      const filter = { _id: req.body.galleryId };
      const update = {
        title: req.body.title,
        galleryType: req.body.galleryType,
        description: req.body.description,
        uploadImages: filePath,
        isPublished: req.body.isPublished,
      };
      var success = await db.gallery.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "gallery not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "gallery updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },

  addConsultantService: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var data = {
        title: req.body.title,
        description: req.body.description,
        shortDescription: req.body.shortDescription,
        uploadImages: filePath,
        isPublished: req.body.isPublished,
      };
      var consoletantService = new db.consultantService(data);
      await consoletantService.save();
      if (consoletantService) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          consoletantService
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", consoletantService);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getConsultantService: async (req, res) => {
    try {
      var obj = await db.consultantService.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateConsultantService: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      const filter = { _id: req.body.consultantServiceId };
      const update = {
        title: req.body.title,
        description: req.body.description,
        shortDescription: req.body.shortDescription,
        uploadImages: filePath,
        isPublished: req.body.isPublished,
      };
      var success = await db.consultantService.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "ConsultantService not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "ConsultantService updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  showNumberlogyResult: async (req, res) => {
    try {
      var userName = req.body.fullName.replace(/\s+/g, '');
      var fullName = userName.toUpperCase();;
      var numberValue = 0;
      var numerologyResult = 0;
      for (var i = 0; i < fullName.length; i++) {
        var numerologyAlphabetFind = await db.numerologyAlphabet.findOne({ alphabetName: fullName[i] });
        numerologyResult = Number(numberValue) + Number(numerologyAlphabetFind.value);
        numberValue = numerologyResult;
        //     if(categoryWithSubCategoryListData[i]._id==list.categoryId._id){
        //       categoryWithSubCategoryListData.splice(i, 0); 

      }
      if (numerologyResult) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          numerologyResult
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", numerologyResult);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },

  vehicleNumerologyResult: async (req, res) => {
    try {
      var vehicleNumber = req.body.vehicleNo.replace(/\s+/g, '');
      var vehicleNo = vehicleNumber.toUpperCase();;
      var numberValue = 0;
      var numerologyResult = 0;


      for (let i = 0; i < vehicleNo.length; i++) {
        const char = vehicleNo[i];
        if (!isNaN(char)) {
          console.log(`${char} is a number`);
          var numerologyAlphabetFind = {
            value: vehicleNo[i]
          }
        } else if (/[a-zA-Z]/.test(char)) {
          var numerologyAlphabetFind = await db.numerologyAlphabet.findOne({ alphabetName: vehicleNo[i] });

          console.log(`${char} is a character`);
        } else {
          console.log(`${char} is something else`);
        }
        numerologyResult = Number(numberValue) + Number(numerologyAlphabetFind.value);
        numberValue = numerologyResult;


      }


      if (numerologyResult) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          numerologyResult
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", numerologyResult);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  addAboutOfGlory: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var data = {
        title: req.body.title,
        description: req.body.description,
        uploadImages: filePath,
        isPublished: req.body.isPublished,
      };
      var aboutOfGlory = new db.aboutOfGlory(data);
      await aboutOfGlory.save();
      if (aboutOfGlory) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          aboutOfGlory
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", aboutOfGlory);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getAboutOfGlory: async (req, res) => {
    try {
      var obj = await db.aboutOfGlory.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateAboutOfGlory: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      const filter = { _id: req.body.aboutId };
      const update = {
        title: req.body.title,
        description: req.body.description,
        uploadImages: filePath,
        isPublished: req.body.isPublished,
      };
      var success = await db.aboutOfGlory.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "AboutOfGlory not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "AboutOfGlory updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addWorshipping: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var data = {
        title: req.body.title,
        description: req.body.description,
        uploadImages: filePath,
        isPublished: req.body.isPublished,
      };
      var worshipping = new db.worshipping(data);
      await worshipping.save();
      if (worshipping) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          worshipping
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", worshipping);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getWorshipping: async (req, res) => {
    try {
      var obj = await db.worshipping.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateWorshipping: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      const filter = { _id: req.body.worshippingId };
      const update = {
        title: req.body.title,
        description: req.body.description,
        uploadImages: filePath,
        isPublished: req.body.isPublished,
      };
      var success = await db.worshipping.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "worshipping not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "worshipping updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addOneStopDestination: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var data = {
        title: req.body.title,
        description: req.body.description,
        price: req.body.price,
        uploadImages: filePath,
        isPublished: req.body.isPublished,
      };
      var oneStopDestination = new db.oneStopDestination(data);
      await oneStopDestination.save();
      if (oneStopDestination) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          oneStopDestination
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", oneStopDestination);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getOneStopDestination: async (req, res) => {
    try {
      var obj = await db.oneStopDestination.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateOneStopDestination: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      const filter = { _id: req.body.oneStopDestinationId };
      const update = {
        title: req.body.title,
        description: req.body.description,
        uploadImages: filePath,
        price: req.body.price,
        isPublished: req.body.isPublished,
      };
      var success = await db.oneStopDestination.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "oneStopDestination not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "oneStopDestination updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addWebnair: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var data = {
        title: req.body.title,
        description: req.body.description,
        date: req.body.date,
        price: req.body.price,
        uploadImages: filePath,
        isPublished: req.body.isPublished,
      };
      var webnair = new db.webnair(data);
      await webnair.save();
      if (webnair) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          webnair
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", webnair);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getWebnair: async (req, res) => {
    try {
      var obj = await db.webnair.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateWebnair: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      const filter = { _id: req.body.webnairId };
      const update = {
        title: req.body.title,
        description: req.body.description,
        uploadImages: filePath,
        date: req.body.date,
        price: req.body.price,
        isPublished: req.body.isPublished,
      };
      var success = await db.webnair.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "webnair not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "webnair updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addMeditatingThoughts: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var data = {
        title: req.body.title,
        description: req.body.description,
        shortBio: req.body.shortBio,
        uploadImages: filePath,
        isPublished: req.body.isPublished,
      };
      var meditatingThoughts = new db.meditatingThoughts(data);
      await meditatingThoughts.save();
      if (meditatingThoughts) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          meditatingThoughts
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", meditatingThoughts);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getMeditatingThoughts: async (req, res) => {
    try {
      var obj = await db.meditatingThoughts.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateMeditatingThoughtsr: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      const filter = { _id: req.body.myMeditatingThoughtsId };
      const update = {
        title: req.body.title,
        description: req.body.description,
        uploadImages: filePath,
        shortBio: req.body.shortBio,
        isPublished: req.body.isPublished,
      };
      var success = await db.meditatingThoughts.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "MeditatingThoughts not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "MeditatingThoughts updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },

  addSpirituality: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var data = {
        title: req.body.title,
        description: req.body.description,
        spiritualityType: req.body.spiritualityType,
        benefits: req.body.benefits,
        uploadImages: filePath,
        isPublished: req.body.isPublished,
      };
      var spirituality = new db.spirituality(data);
      await spirituality.save();
      if (spirituality) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          spirituality
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", spirituality);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getSpirituality: async (req, res) => {
    try {
      var obj = await db.spirituality.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateSpirituality: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      const filter = { _id: req.body.spiritualityId };
      const update = {
        title: req.body.title,
        description: req.body.description,
        spiritualityType: req.body.spiritualityType,
        uploadImages: filePath,
        benefits: req.body.benefits,
        isPublished: req.body.isPublished,
      };
      var success = await db.spirituality.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Spirituality not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Spirituality updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addVastuShastraEntry: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var data = {
        title: req.body.title,
        description: req.body.description,
        vastuShastraEntryType: req.body.vastuShastraEntryType,
        uploadImages: filePath,
        isPublished: req.body.isPublished,
      };
      var vastuShastraEntry = new db.vastuShastraEntry(data);
      await vastuShastraEntry.save();
      if (vastuShastraEntry) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          vastuShastraEntry
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", vastuShastraEntry);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getVastuShastraEntry: async (req, res) => {
    try {
      var obj = await db.vastuShastraEntry.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateVastuShastraEntry: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      const filter = { _id: req.body.vastuShastraEntryId };
      const update = {
        title: req.body.title,
        description: req.body.description,
        vastuShastraEntryType: req.body.vastuShastraEntryType,
        uploadImages: filePath,
        isPublished: req.body.isPublished,
      };
      var success = await db.vastuShastraEntry.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "VastuShastraEntry not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "VastuShastraEntry updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addSummaryChartOfNumbers: async (req, res) => {
    try {

      var data = {
        numberValue: req.body.numberValue,
        planet: req.body.planet,
        personality: req.body.personality,
        finance: req.body.finance,
        healthProblem: req.body.healthProblem,
        importantYear: req.body.importantYear,
        fortunateColours: req.body.fortunateColours,
        fortunateDays: req.body.fortunateDays,
        fortunateDirection: req.body.fortunateDirection,
        description: req.body.description,

      };
      var summaryChartOfNumbers = new db.summaryChartOfNumbers(data);
      await summaryChartOfNumbers.save();
      if (summaryChartOfNumbers) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          summaryChartOfNumbers
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", summaryChartOfNumbers);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getSummaryChartOfNumbers: async (req, res) => {
    try {
      var obj = await db.summaryChartOfNumbers.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  editSummaryChartOfNumbers: async (req, res) => {
    try {
      const filter = { _id: req.body.numerologyResultId };
      const update = {
        numberValue: req.body.numberValue,
        planet: req.body.planet,
        personality: req.body.personality,
        finance: req.body.finance,
        healthProblem: req.body.healthProblem,
        importantYear: req.body.importantYear,
        fortunateColours: req.body.fortunateColours,
        fortunateDays: req.body.fortunateDays,
        fortunateDirection: req.body.fortunateDirection,
        description: req.body.description,
      };
      var success = await db.summaryChartOfNumbers.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Summary Chart Of Numbers not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Summary Chart Of Numbers updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },



  addSummaryChartOfMonths: async (req, res) => {
    try {

      var data = {
        numberValue: req.body.numberValue,
        personality: req.body.personality,
        healthProblem: req.body.healthProblem,
        marriagePartnerAndFriendsBornBetween: req.body.marriagePartnerAndFriendsBornBetween,
        fortunateColours: req.body.fortunateColours,
        fortunateDays: req.body.fortunateDays,
        fortunateJewels: req.body.fortunateJewels,
        description: req.body.description,

      };
      var summaryChartOfMonths = new db.summaryChartOfMonths(data);
      await summaryChartOfMonths.save();
      if (summaryChartOfMonths) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          summaryChartOfMonths
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", summaryChartOfMonths);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getSummaryChartOfMonths: async (req, res) => {
    try {
      var obj = await db.summaryChartOfMonths.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  editSummaryChartOfMonths: async (req, res) => {
    try {
      const filter = { _id: req.body.numerologyResultId };
      const update = {
        numberValue: req.body.numberValue,
        personality: req.body.personality,
        healthProblem: req.body.healthProblem,
        marriagePartnerAndFriendsBornBetween: req.body.marriagePartnerAndFriendsBornBetween,
        fortunateColours: req.body.fortunateColours,
        fortunateDays: req.body.fortunateDays,
        fortunateJewels: req.body.fortunateJewels,
        description: req.body.description,
      };
      var success = await db.summaryChartOfMonths.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Summary Chart Of Numbers not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Summary Chart Of Numbers updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },


  addPalmistrySign: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var data = {
        title: req.body.title,
        description: req.body.description,
        uploadImages: filePath,
        isPublished: req.body.isPublished,
      };
      var palmistry = new db.palmistry(data);
      await palmistry.save();
      if (palmistry) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          palmistry
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", palmistry);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getPalmistrySign: async (req, res) => {
    try {
      var obj = await db.palmistry.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },

  updatePalmistrySign: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      const filter = { _id: req.body.palmistryId };
      const update = {
        title: req.body.title,
        description: req.body.description,
        uploadImages: filePath,
        isPublished: req.body.isPublished,
      };
      var success = await db.palmistry.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "gallery not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "gallery updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addHomePageSlider: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var data = {
        title: req.body.title,
        description: req.body.description,
        uploadImages: filePath,
        isPublished: req.body.isPublished,
      };
      var homePageSlider = new db.homePageSlider(data);
      await homePageSlider.save();
      if (homePageSlider) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          homePageSlider
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", homePageSlider);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getHomePageSlider: async (req, res) => {
    try {
      var obj = await db.homePageSlider.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },

  updateHomePageSlider: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      const filter = { _id: req.body.homePageSliderId };
      const update = {
        title: req.body.title,
        description: req.body.description,
        uploadImages: filePath,
        isPublished: req.body.isPublished,
      };
      var success = await db.homePageSlider.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "HomePageSlider not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "HomePageSlider updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addAnnuallyPlanetaryEphemeris: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var data = {
        title: req.body.title,
        year: req.body.year,
        description: req.body.description,
        uploadImages: filePath,
        isActive: 1,
      };
      var annuallyPlanetaryEphemeris = new db.annuallyPlanetaryEphemeris(data);
      await annuallyPlanetaryEphemeris.save();
      if (annuallyPlanetaryEphemeris) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          annuallyPlanetaryEphemeris
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", annuallyPlanetaryEphemeris);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },

  getAnnuallyPlanetaryEphemeris: async (req, res) => {
    try {
      var obj = await db.annuallyPlanetaryEphemeris.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateAnnuallyPlanetaryEphemeris: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      const filter = { _id: req.body.annuallyPlanetaryEphemerisId };
      const update = {
        title: req.body.title,
        year: req.body.year,
        description: req.body.description,
        uploadImages: filePath,
        isActive: 1,
      };
      var success = await db.annuallyPlanetaryEphemeris.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "AnnuallyPlanetaryEphemeris not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addMyMottoMyCode: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var data = {

        myMotto: req.body.myMotto,
        myCode: req.body.myCode,
        designation: req.body.designation,
        description: req.body.description,
        uploadImages: filePath,
        isActive: 1,
      };
      var myMottoMyCode = new db.myMottoMyCode(data);
      await myMottoMyCode.save();
      if (myMottoMyCode) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          myMottoMyCode
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", myMottoMyCode);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },

  getMyMottoMyCode: async (req, res) => {
    try {
      var obj = await db.myMottoMyCode.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateMyMottoMyCode: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      const filter = { _id: req.body.myMottoMyCodeId };
      const update = {
        myMotto: req.body.myMotto,
        myCode: req.body.myCode,
        designation: req.body.designation,
        description: req.body.description,
        uploadImages: filePath,
        isActive: 1,
      };
      var success = await db.myMottoMyCode.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "MyMottoMyCode not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addAuspiciousHints: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var data = {
        title: req.body.title,
        description: req.body.description,
        shortBio: req.body.shortBio,
        uploadImages: filePath,
        isPublished: req.body.isPublished,
      };
      var auspiciousHints = new db.auspiciousHints(data);
      await auspiciousHints.save();
      if (auspiciousHints) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          auspiciousHints
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", auspiciousHints);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getAuspiciousHints: async (req, res) => {
    try {
      var obj = await db.auspiciousHints.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateAuspiciousHints: async (req, res) => {
    try {
      var profilePicture = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      if (imageArray["profilePicture"]) {
        imageArray["profilePicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            filePath = img["path"];
            profilePicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      const filter = { _id: req.body.auspiciousHintsId };
      const update = {
        title: req.body.title,
        description: req.body.description,
        uploadImages: filePath,
        shortBio: req.body.shortBio,
        isPublished: req.body.isPublished,
      };
      var success = await db.auspiciousHints.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Auspicious Hints not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Auspicious Hints updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addPalmistryResults: async (req, res) => {
    try {
      var leftHandPicture = [];
      var imageArray = req.files;
      var leftHandFilePath;
      var i = 0;
      if (imageArray["leftHandPicture"]) {
        imageArray["leftHandPicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            leftHandFilePath = img["path"];
            leftHandPicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var rightHandPicture = [];
      var imageArray = req.files;
      var rightHandFilePath;
      var i = 0;
      if (imageArray["rightHandPicture"]) {
        imageArray["rightHandPicture"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            rightHandFilePath = img["path"];
            rightHandPicture.push({
              Image: img["path"],
              filename: img["filename"],
            });
            i++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload image file for image"
            );
          }
        });
      }
      var data = {

        userId: req.body.userId,
        leftHandPicture: leftHandFilePath,
        rightHandPicture: rightHandFilePath,
      };
      var palmistryResults = new db.palmistryResults(data);
      await palmistryResults.save();
      if (palmistryResults) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          palmistryResults
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", palmistryResults);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },

  updatePalmistryResults: async (req, res) => {
    try {
      const filter = { _id: req.body.palmistryResultsId };
      const update = {
        leftHandResults: req.body.leftHandResults,
        rightHandResults: req.body.rightHandResults,
       
      };
      var palmistryResults = await db.palmistryResults.findByIdAndUpdate(filter, update, {
        new: true,
      });


      if (palmistryResults) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          palmistryResults
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", palmistryResults);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getPalmistryResults: async (req, res) => {
    try {

      var obj = await db.palmistryResults.find({}).populate({
        path: "userId",
        select: [
          "name",
          // "emailId",
          // "mobileNo",

        ],
      });


      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          obj
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
};
