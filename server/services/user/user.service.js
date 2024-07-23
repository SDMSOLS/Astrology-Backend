const db = require("../../dbConnection/dao");
const sendResponse = require("../../helpers/responseHandler");
var https = require("https");
let mongoose = require("mongoose");
var _ = require("lodash");
const encryptDecrypt = require("../../helpers/cryptoPassword");
const generateToken = require("../../helpers/generateAuthToken");
var commonEmail = require("../food/commonEmail");
const otpGenerator = require('otp-generator');
const axios = require('axios');
var nodemailer = require("nodemailer");
const restaurant = require("../../models/restaurant");
var generator = require("generate-password");
var random = require("random-number-generator");
const googleMapController = require('../../controllers/googleMapController');
var loadDashItemFilter = require('lodash');
var itemPriceDiscountCommon = require("../../services/admin/itemPriceDiscountCommon");
var Double = require("mongodb").Double;



module.exports = {
  contact_us: async (req, res) => {
    try {
      var firstName = req.body.firstName;
      var lastName = req.body.lastName;
      var emailId = req.body.emailId;
      var mobileNumber = req.body.mobileNumber;
      var subject = req.body.subject;
      var description = req.body.description;
      const filterResult = await commonEmail.customFilterMethod(
        firstName, emailId, mobileNumber, subject, description)
      var data = {
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        emailId: req.body.emailId,
        mobileNumber: req.body.mobileNumber,
        subject: req.body.subject,
        description: req.body.description,
      };
      var contactUs = new db.contact_us(data);
      await contactUs.save();
      if (contactUs) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Submitted",
          contactUs
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", contactUs);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  createUserAccount: async (req, res) => {
    try {
      if (req.body.userType == 'customer') {
        var userFind = await db.user.findOne({ email: req.body.emailId })

      } else {
        var userFind = await db.restaurant.findOne({ username: req.body.emailId })

      }


      if (userFind) {
        sendResponse.to_user(
          res,
          201,
          null,
          "User already exists.",
          userFind
        );

      } else {
        var otp = otpGenerator.generate((req.body.isMobileAPI == 'true') ? 4 :6, { upperCaseAlphabets: false, specialChars: false, lowerCaseAlphabets: false });
        var msg = `Dear ${req.body.fullName}, Your One Time OTP is ${otp} which is only valid for 10-minutes. Don't disclose the OTP with anybody for security reasons. Thanks and Regards SDM Team`;
        var now = Date.now();
        var time = now + parseInt("10") * 60 * 1000; /*24 hrs in ms*/
        const options = {
          method: 'POST',
          url: 'https://msgn.mtalkz.com/api',//'http://msg.mtalkz.com/V2/http-api-post.php',
          headers: {
            accept: 'application/json',
            'Content-Type': 'application/json',

          },
          data:
          {
            "apikey": "evIFhxEMHqtndhK0",
            "senderid": "SDMTWF",
            "number": req.body.mobileNumber,//"+917325945643",
            "message": msg,
            "format": "json"
          }

        };

        axios
          .request(options)
          .then(function (response) {

            var otpWithTimestamp = {
              OTP: otp,
              timestamp: time
            }
            var combined = { ...otpWithTimestamp, ...response.data };
            if (combined.message == 'You have insufficient credit' || combined.message == 'Invalid Api Key') {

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
                subject: "Your OTP",
                text: "Your OTP",
                html:
                  "Dear " +
                  req.body.fullName +
                  ",<br>" + "Your One Time OTP is " + combined.OTP + " which is only valid for 10-minutes. Don't disclose the OTP with anybody for security reasons.<br><br>" +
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
            } else {
              sendResponse.to_user(
                res,
                200,
                null,
                combined,
                "OTP Sent to Your Mobile Number"
              );
            }

          })
          .catch(function (error) {
            console.error(error);
          });
      }

    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  saveUserDataSave: async (req, res) => {
    try {
      var userFind = await db.user.findOne({ email: req.body.emailId })
      if (userFind) {
        sendResponse.to_user(
          res,
          201,
          null,
          "Already Existed.",
          userFind
        );

      } else {
        var userRoleData = {
          role: req.body.role ? req.body.role : 1,
          roleName: req.body.roleName ? req.body.roleName : 'Customer',
          roleNote: req.body.roleNote ? req.body.roleNote : 'Testing',
          previledge: req.body.previledge ? req.body.previledge : 1,
          description: req.body.description ? req.body.description : 'test decsription',
        }
        var userRoleData = await db.userRole(userRoleData);
        await userRoleData.save();

        /**
        * Campaigner USER is created 
        * @userCampaignerDataID FKey to CAMPAIGNER collection
        */

        var userRoleID = userRoleData._id;

        if (userRoleData) {
          var userUserRoleData = {
            userRoleId: userRoleID,
          }
          var userUserRoleData = await db.userUserRole(userUserRoleData);
          await userUserRoleData.save();
        }

        if (userUserRoleData) {
          var data = {
            name: req.body.fullName,
            email: req.body.emailId,
            password: req.body.password,
            phone: req.body.mobileNumber,
            role: userRoleID//userUserRoleData._id
          };
          var userDetails = new db.user(data);
          await userDetails.save();
        }
        if (userDetails) {
          var userUserRoleUpdateData = {
            userId: userDetails._id,
          }

          var userUserRoleUpdateSuccess = await db.userUserRole.findByIdAndUpdate({ _id: userUserRoleData._id }, userUserRoleUpdateData, {
            new: true,
          });
        }

        if (userUserRoleUpdateSuccess) {
          authToken = generateToken.authToken({
            _id: userDetails._id,
          });
          sendResponse.to_user(
            res,
            200,
            null,
            "Submitted",
            {
              userToken: authToken,
              userData: {
                userName: userDetails.name,
                userId: userDetails._id,
                emailId: userDetails.email,
                role: {
                  _id: userRoleData._id,
                  role: userRoleData.role,
                  roleName: userRoleData.roleName,
                  roleNote: userRoleData.roleNote,
                  previledge: userRoleData.previledge
                },
                mobileNo: userDetails.phone,
                password: userDetails.password,
                address: userDetails.address,
                userCreatedDate: userDetails.createdAt,
                // profilePic: userData.profilePic,
              },
            }
          );
        } else {
          sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", userDetails);
        }
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  userLogin: async (req, res) => {
    try {
      let filter = {
        email: req.body.emailId,
        password: req.body.password//encryptDecrypt.encrypt(req.body.password),
      };

      var options = {
        select: [
          "name",
          "_id",
          "email",
          "role",
          "phone",
          "password",
          "address",
          "createdAt"
        ],
        populate: [
          {
            path: "role",
            select: [
              "role",
              "roleName",
              "roleNote",
              "previledge",
            ],
          },


        ],
        lean: true,
        page: parseInt(req.query.page) || 1,
        limit: 20,
        sort: { createdAt: -1 },
      };
      var userData = await db.user.paginate(filter, options);
      var obj = _.filter(userData.docs, function (o) { return o.address != null; });
      // var obj = _.filter(userData.docs, function (o) { return o.address.status != false; });

      if (obj != "") {

        for (var i = 0; i < obj.length; i++) {

          for (var j = 0; j < obj[i].address.length; j++) {
            var addressName = await db.address.findById({
              _id: obj[i].address[j].toString(),
              status: true
            }).populate({
              path: "location",
              select: [
                "coordinates",
              ],
            });
            if (addressName) {
              var addressId = addressName._id;
              var deliveryAddress = addressName.deliveryAddress;
              var label = addressName.label;
              var selected = addressName.selected;
              var status = addressName.status;
              var location = addressName.location.coordinates;
              var details = addressName.details;
              // obj[i].address[j] = [addressId, deliveryAddress, label, location, selected, status, details];
              var address = {
                "id": addressId,
                "deliveryAddress": deliveryAddress,
                "label": label,
                "location": location,
                "isSelected": selected,
                "status": status,
                "details": details
              }
              obj[i].address[j] = address
            }
          }
        }
      }

      if (userData.docs.length > 0) {
        authToken = generateToken.authToken({
          _id: userData.docs[0]._id,
        });
        sendResponse.to_user(res, 200, null, "Login successfully!!", {
          userToken: authToken,
          userData: {
            userName: userData.docs[0].name,
            userId: userData.docs[0]._id,
            emailId: userData.docs[0].email,
            role: userData.docs[0].role,
            mobileNo: userData.docs[0].phone,
            password: userData.docs[0].password,
            address: userData.docs[0].address,
            userCreatedDate: userData.docs[0].createdAt,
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


  getRestaurant: async (req, res) => {
    try {
      var filter = {
        status: 1,
        isActive: true,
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

  getRestaurantInHomePage: async (req, res) => {
    try {
      var type = req.query.filterType;
      if (type == 'All') {

        var filter = {
          status: 1,
          isActive: true,
          $or: [
            {
              "city.name": {
                $regex: ".*" + req.query.city + ".*",
                $options: "si",
              },
            },

          ],
        };

      } else if (type == 'Rating') {
        var filter = {
          isActive: true,
          "totalAveargeReview": { $gte: 4 }
        }
      } else if (type == 'Pure veg') {
        var filter = {
          isActive: true,
          restaurantId: { $in: restaurantList },
          "typeOfFood": 'Veg'

        }
      } else if (type == 'Offers') {
        var filter = {
          isActive: true,
          restaurantId: { $in: restaurantList },
          "discountPercentage": { $gte: 40 }

        }
      } else if (type == 'price-between') {
        var filter = {
          isActive: true,
          restaurantId: { $in: restaurantList },
          $and: [
            {
              "price": { $gte: 100 }
            },
            {
              "price": { $lte: 200 }
            }
          ]
        }
      } else if (type == 'price-lessthan') {
        var filter = {
          isActive: true,
          restaurantId: { $in: restaurantList },
          price: { $lte: 100 }

        }

      }
      var restaurantFind = await db.restaurant.find(filter).populate({
        path: "location",
        select: [
          "coordinates",

        ],
      });
      var finalRestaurantList = [];
      var destinationsLatinute = '';
      for (var i = 0; i < restaurantFind.length; i++) {
        var itemAvailaleInThisRestaurant = await db.item.find({ restaurantId: restaurantFind[i]._id }).sort({ "discountPercentage": -1 }).limit(1);
        if (itemAvailaleInThisRestaurant.length > 0) {

          finalRestaurantList.push([restaurantFind[i]._doc, itemAvailaleInThisRestaurant[0].discountPercentage]);
          if (type == 'Fast Delivery') {
            destinationsLatinute = destinationsLatinute + restaurantFind[i].location.coordinates.latitude + ',' + restaurantFind[i].location.coordinates.longitude + '|';

          }
        }
      }

      if (type == 'Fast Delivery') {


        var filterData = {
          status: 1,
          isActive: true,
          $or: [
            {
              "city.name": {
                $regex: ".*" + req.query.city + ".*",
                $options: "si",
              },
            },

          ],
        };

        if (destinationsLatinute != '' || req.query.address) {
          var restaurantCompairIndexArray = [];
          var finalDestination = destinationsLatinute.substring(0, destinationsLatinute.length - 1)
          var originAddress = req.query.address;
          var config = {
            method: 'get',
            url: `https://maps.googleapis.com/maps/api/distancematrix/json?departure_time=now&mode=driving&origins=${originAddress}&destinations=${finalDestination}&units=metric&key=AIzaSyBKCEYxS3zsHKPjkRADNO6FZqAXU9twzKQ`,
            headers: {}
          };

          axios(config)
            .then(async function (response) {


              var distanceList = response.data.rows[0].elements;
              for (var k = 0; k < distanceList.length; k++) {
                var distanceInKm = distanceList[k].distance.text.substring(0, distanceList[k].distance.text.length - 3)
                if (Number(distanceInKm) < 5) {
                  restaurantCompairIndexArray.push(k);
                }
              }
              var restaurantFind = await db.restaurant.find(filterData).populate({
                path: "location",
                select: [
                  "coordinates",

                ],
              });


              var finalRestaurantList = [];
              for (var m = 0; m < restaurantCompairIndexArray.length; m++) {
                for (var i = 0; i < restaurantFind.length; i++) {
                  var itemAvailaleInThisRestaurant = await db.item.find({ restaurantId: restaurantFind[i]._id }).sort({ "discountPercentage": -1 }).limit(1);

                  if (restaurantCompairIndexArray[m] == i) {
                    finalRestaurantList.push([restaurantFind[i]._doc, itemAvailaleInThisRestaurant[0].discountPercentage])

                  }
                }

              }

              var favourite = [];
              if (req.query.userId != '') {
                const option = { userId: req.query.userId };
                favourite = await db.favRestuarant.find(option);
              }

              if (finalRestaurantList != "") {
                var findFromDBList = finalRestaurantList;
                for await (const file of findFromDBList) {
                  for (fav of favourite) {
                    if (fav["restaurantId"].toString() == file[0]["_id"].toString()) {
                      file[0]["favouriteStatus"] = 1;
                    }

                  }

                }
                sendResponse.to_user(
                  res,
                  200,
                  null,
                  "get successfully",
                  findFromDBList
                );
              } else {
                sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
              }

            }).catch(function (error) {
              console.error(error);
              return error.message;
            })
        }



      } else {

        var favourite = [];
        if (req.query.userId != '') {
          const option = { userId: req.query.userId };
          favourite = await db.favRestuarant.find(option);
        }

        if (finalRestaurantList != "") {
          var findFromDBList = finalRestaurantList;
          for await (const file of findFromDBList) {
            for (fav of favourite) {
              if (fav["restaurantId"].toString() == file[0]["_id"].toString()) {
                file[0]["favouriteStatus"] = 1;
              }

            }

          }
          sendResponse.to_user(
            res,
            200,
            null,
            "get successfully",
            findFromDBList
          );
        } else {
          sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
        }
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getSubCategoryForHomePage: async (req, res) => {
    try {
      var filter = {
        status: 1,
        isActive: true,
        $or: [
          {
            "city.name": {
              $regex: ".*" + req.query.city + ".*",
              $options: "si",
            },
          },

        ],
      };
      var restaurantFind = await db.restaurant.find(filter);
      var itemListId = [];
      var restaurantIdList = []
      for (var i = 0; i < restaurantFind.length; i++) {
        restaurantIdList.push(restaurantFind[i]._id)

      }
      var itemFind = await db.item.find({ restaurantId: { $in: restaurantIdList }, isActive: true, })
      for (var j = 0; j < itemFind.length; j++) {
        itemListId.push(itemFind[j]._id)

      }
      var findFromItemSubCategoryCategoryList = await db.itemCategories.find({ itemId: { $in: itemListId } }).populate({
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
          "image",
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
          "variation",
          "index",
          "isActive",
          "price",
          "typeOfFood",
          "thaliFood",
          "preparationTime"
        ],
      });

      var finalList = [];
      for (var p = 0; p < findFromItemSubCategoryCategoryList.length; p++) {
        if (findFromItemSubCategoryCategoryList[p].subCategoryId) {
          if (p == 0) {
            finalList.push(findFromItemSubCategoryCategoryList[p].subCategoryId._doc)

          }
          var categoryFilter = loadDashItemFilter.filter(finalList, x => x._id === findFromItemSubCategoryCategoryList[p].subCategoryId._doc._id);
        }

        if (categoryFilter == 0) {
          finalList.push(findFromItemSubCategoryCategoryList[p].subCategoryId)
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
  
  userUpdateProfile: async (req, res) => {
    try {
      const filter = { _id: req.body.userId };
      const update = {
        name: req.body.userName,
        email: req.body.emailId,
        phone: req.body.mobileNo,
        password: req.body.password,
      };
      var success = await db.user.findByIdAndUpdate(filter, update, {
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
  userForgotPassword: async (req, res) => {
    try {
      var condition = {
        email: req.body.email,
        // status: 1,
      };
      var userData = await db.user.findOne(condition);
      if (!userData) {
        sendResponse.to_user(res, 400, null, "Email ID doesn't Exist", null);
      } else {
        var otpExpiryTime = 10
        var now = Date.now();
        var time =
          now + otpExpiryTime * 60 * 1000; /24 hrs in ms/
        var otpGen = random(999999, 111111); // random integer between 10 and 50
        var otpUpdated = await db.user.findOneAndUpdate(
          {
            email: req.body.email,
          },
          {
            $set: {
              otp: otpGen,
              otpExpireTime: time,
              verifyOtp: true
            },
          },
          { new: true }
        );
        if (otpUpdated) {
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

      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  userGetOtpTime: async (req, res) => {
    try {
      var emailOfUser = await db.user.find({ username: req.query.id });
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
  userVerifyOtp: async (req, res) => {
    try {
      var condition = {
        email: req.body.email,
      };
      var userData = await db.user.findOne(condition);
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
  userResetPassword: async (req, res) => {
    try {
      if (req.body.newPassword == req.body.confirmPassword) {
        var success = await db.user.findOne({
          email: req.body.email,
          verifyOtp: true,
        });
        if (!success) {
          sendResponse.to_user(res, 400, null, "Email ID doesn't Exist", null);
        } else {
          await db.user.findOneAndUpdate(
            {
              email: req.body.email,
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
  favouriteProduct: async (req, res) => {

    try {
      const filter = {
        itemId: req.body.itemId,
        userId: req.body.userId,
      };

      var obj = await db.favourite.findOne(filter);
      if (!obj) {
        req.body.status = 1;
        var favourite = new db.favourite(req.body);
        await favourite.save();
        sendResponse.to_user(
          res,
          200,
          null,
          "Added",
          favourite
        );
      } else {
        const filter = {
          itemId: req.body.itemId,
          userId: req.body.userId,
        };
        var obj = await db.favourite.findOne(filter);
        obj.status = 0;
        var success = await db.favourite.deleteOne(filter);
        sendResponse.to_user(
          res,
          200,
          null,
          "Removed",
          obj
        );
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },


  getfavouriteProduct: async (req, res) => {
    try {

      var obj = await db.favourite
        .find({
          userId: req.query.userId,
        }).populate({
          path: "itemId",
          select: [
            "title",
            "totalAveargeReview",
            "discountPercentage",
            "restaurantId",
            "description",
            "image",
            "variation",
            "index",
            "isActive",
            "price",
            "typeOfFood",
            "thaliFood",
            "preparationTime",
            "priceAfterDiscount"

          ],
        })

      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "Content get successfully",
          obj
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          "NO_CONTENT",
          "No Data Avilable",
          obj
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },

  deleteFavProduct: async (req, res) => {
    try {
      var success = await db.favourite.findByIdAndRemove(req.params.id);
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Product not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Product Deleted Successfully",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },

  createUserAddress: async (req, res) => {
    try {
      var locationData = {
        // address: restaurantDetailsData.areaName,
        latitude: req.body.latitude,
        longitude: req.body.longitude,

      }
      var pointDataSuccess = await db.point({ coordinates: locationData });
      await pointDataSuccess.save();
      if (pointDataSuccess) {
        if (req.body.plotNumber != '' && req.body.plotNumber != null && req.body.plotNumber != undefined) {
          var deliveryAddress = req.body.plotNumber + ' ' + req.body.deliveryAddress;
        } else {
          var deliveryAddress = req.body.deliveryAddress;
        }
        var addressData = {
          location: pointDataSuccess._id,
          deliveryAddress: deliveryAddress,
          label: req.body.label,
          details: req.body.plotNumber,
          selected: true
        }
        var address = new db.address(addressData);
        await address.save();
      }
      if (address) {
        var userFind = await db.user.findOne({ _id: req.body.userId });
        var userAddressList = userFind.address;

        for (var i = 0; i < userAddressList.length; i++) {
          var updateDefaultSelected = await db.address.findOneAndUpdate({ _id: userAddressList[i] }, { "selected": false }, {
            new: true,
          });

        }
        userAddressList.push(address._id);
        // const filter = { _id: req.body.userId };
        const update = {
          address: userAddressList,

        };

        var success = await db.user.findByIdAndUpdate({ _id: req.body.userId }, update, {
          new: true,
        });

        // const filter = { _id: req.body.userId };
        // const update = {
        //   address: address._id,

        // };

        // var success = await db.user.findByIdAndUpdate(filter, update, {
        //   new: true,
        // });
      }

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
          "updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },

  phonepePaymentDataSave: async (req, res) => {
    try {
      var customerExpectationDate = []
      var isMobileAPI = req.body.isMobileAPI;
      var itemsList = [];
      var restaurantIdList = [];
      var cartDataList = JSON.parse(req.body.cartDataList);
      var intentData = JSON.parse(req.body.intentData)
      var addressData = JSON.parse(req.body.addressData)
      var statusType = req.body.statusType;
      var orderIsExistOrNOt = await db.order.findOne({ orderId: intentData.orderId });
      customerExpectationDate = (isMobileAPI == 'true') ? JSON.parse(JSON.stringify(intentData.customerExpectationDate)) : JSON.parse(intentData.customerExpectationDate);//JSON.parse(intentData.customerExpectationDate)
      if (orderIsExistOrNOt) {
        //existed
      } else {
        if (addressData.adressShow == 1) {
          var isPickupByRider = true
        } else {
          var isPickupByRider = false
        }
        // var orderNUmberGenerate = generator.generate({
        //   length: 8,
        //   numbers: true,
        // });
        if (isMobileAPI == 'true') {

          for (let index = 0; index < cartDataList.length; index++) {
            const foodItem = cartDataList[index].food;
            const restaurantId = cartDataList[index].food.restaurant.id;
  
            let itemId = foodItem.id;
            let itemTitle = foodItem.title;
            let itemDescription = foodItem.description;
            let itemImage = foodItem.image;
            let itemPrice = foodItem.price ? foodItem.price : 0;
            let itemPriceAfterDiscount = foodItem.priceAfterDiscount;
            let itemDiscount = foodItem.discountPercentage;
            let itemQuantity = cartDataList[0].quantity;
  
            let saveOrderItem = {
              item: itemId,
              title: itemTitle,
              description: itemDescription,
              image: itemImage,
              price: itemPrice,
              priceAfterDiscount: itemPriceAfterDiscount,
              discount: itemDiscount,
              quantity: itemQuantity,
            }
            var orderItem = new db.orderItem(saveOrderItem);
            await orderItem.save();
            itemsList.push(orderItem._id);
  
            var itemRestaurantId = restaurantId ;
    
            var restaurantTableData = await db.restaurant.findById({ _id: itemRestaurantId });
            restaurantIdList.push(restaurantTableData._id)
          }
        }
        else {
        for (var i = 0; i < cartDataList.length; i++) {
          var itemFind = await db.item.findById({ _id: cartDataList[i]._id });


          let saveOrderItem = {
            title: itemFind.title,
            item: itemFind._id,
            description: itemFind.description,
            image: itemFind.image,
            price: itemFind.price ? itemFind.price : 0,
            priceAfterDiscount: itemFind.priceAfterDiscount,
            quantity: cartDataList[i].qty,
            discount: itemFind.discountPercentage,

          };
          var orderItem = new db.orderItem(saveOrderItem);
          await orderItem.save();
          itemsList.push(orderItem._id);
          var itemRestaurantId = cartDataList[i].restaurantId._id ? cartDataList[i].restaurantId._id : cartDataList[i].restaurantId;

          var restaurantTableData = await db.restaurant.findById({ _id: itemRestaurantId });
          restaurantIdList.push(restaurantTableData._id)
        }
      }
        var expectationDate = [];
        // if (customerExpectationDate == []) {
        //   customerExpectationDate.push(new Date(intentData.estimatedDeliveryTime));//need to check after doing frontend code
        // }
        if (customerExpectationDate == [] || customerExpectationDate.length == 0) {
          customerExpectationDate.push(new Date(intentData.estimatedDeliveryTime));//need to check after doing frontend code
        }
        for (var k = 0; k < customerExpectationDate.length; k++) {
          expectationDate.push(new Date(customerExpectationDate[k]));

        }
        var time = req.body.newdateTime;

        var orderStatusList = [];
        var orderStatusesList = [];

        for (var m = 0; m < expectationDate.length; m++) {
          orderStatusList.push({
            statusType: statusType,
            time: time,
            reasonForDelay: req.body.reasonForDelay
          });

          orderStatusesList.push({
            orderStatus: orderStatusList,
          });
        }

        let saveOrder = {
          orderId: intentData.orderId,
          restaurant: restaurantIdList,
          deliveryAddress: addressData.addressId,
          orderItem: itemsList,
          user: mongoose.Types.ObjectId(req.body.userId),
          paymentMethod: intentData.paymentMode,
          paidAmount: intentData.paidAmount,
          orderAmount: intentData.amount,
          orderStatuses: orderStatusesList,
          GST: intentData.GST,
          // status: statuses,//1,
          paymentStatus: 0,
          isPickupByRider: isPickupByRider,
          deliveryCharges: intentData.deliveryCharges ? intentData.deliveryCharges : 0,
          arrivalTime: new Date(),
          estimatedTime: new Date(intentData.estimatedDeliveryTime),
          customerExpectationDate: expectationDate,
        };
        let orderDetail = new db.order(saveOrder);
        await orderDetail.save();
        //--------------Order details part end------------------------//
        if (orderDetail) {

          ///donation Amount Store
          let donationDetails = {
            orderId: orderDetail._id,
            orderAmount: intentData.amount,
            donationAmount: intentData.donationAmount,
            status: 0

          };
          let donationDetail = new db.donation(donationDetails);
          await donationDetail.save();

          var restaurantOrderStatus = await db.order.findOne({ _id: orderDetail._id }).populate({
            path: "user",
            select: [
              "name",
              "email",
              "phone"
            ],
          }).populate({
            path: "restaurant",
            select: [
              "name",
            ],
          });

          // var orderStatusList = restaurantOrderStatus.orderStatus;
          var statuses = [];

          for (var n = 0; n < restaurantOrderStatus.orderStatuses.length; n++) {
            statuses.push({
              orderStatusId: restaurantOrderStatus.orderStatuses[n]._id,
              status: 1
            });
          }

          var orderUpdate = await db.order.findOneAndUpdate(
            {
              _id: orderDetail._id,
            },
            {
              $set: {
                statuses: statuses,
                donation: donationDetail._id
              },
            },
            { new: true }
          );



          // let save = {
          //   paymentMethod: intentData.paymentMode,
          //   paymentId: intentData.transactionId ? intentData.transactionId : '',
          //   userId: req.body.userId,
          //   isSuccess: true,
          //   amount: intentData.amount,
          //   getwayTax: 0,
          //   platFormFeePercentage: 0,
          //   platFormFee: 0,
          //   invoice: intentData.invoice,
          //   orderId: orderDetail._id,
          //   transactionId: intentData.transactionId ? intentData.transactionId : '',
          //   itemId: itemsList

          // };
          // let productPayment = new db.paymentInformation(save);
          // await productPayment.save();

          var otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false, lowerCaseAlphabets: false });
          var supportTeam = 'Twamashrita Food';
          var trackUrl = 'https://twamashrita.com';//https://twamashrita.com/order/tracking?orderId=' + orderDetail._id;
          var msg = `Dear ${restaurantOrderStatus.user.name}, Your Order is placed . Thank you for placing order at ${supportTeam}. We would happy to serve you soon.Track your order ${trackUrl} Thanks and Regards SDM Team`;
          var now = Date.now();
          var time = now + parseInt("10") * 60 * 1000; /24 hrs in ms/
          const options = {
            method: 'POST',
            url: 'https://msgn.mtalkz.com/api',//'http://msg.mtalkz.com/V2/http-api-post.php',
            headers: {
              accept: 'application/json',
              'Content-Type': 'application/json',

            },
            data:
            {
              "apikey": "evIFhxEMHqtndhK0",
              "senderid": "SDMTWF",
              "number": restaurantOrderStatus.user.phone + ',8637272271,7325945643',//"restaurantOrderStatus.user.phone",
              "message": msg,
              "format": "json"
            }

          };



          axios
            .request(options)
            .then(function (response) {

              var otpWithTimestamp = {
                OTP: otp,
                timestamp: time
              }
              var combined = { ...otpWithTimestamp, ...response.data };
              if (combined.message == 'You have insufficient credit' || combined.message == 'Invalid Api Key') {

                var arrayUsersMail = ['deep.dw@gmail.com', 'rajarajaindia48@gmail.com']

                var ccemailId = arrayUsersMail.join(', ');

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
                  bcc: ccemailId,
                  subject: "Order Placed",
                  text:
                    "Thank you for ordering",
                  html:
                    "Dear " +
                    restaurantOrderStatus.user.name +
                    ",<br><br>" +
                    "Your Order is placed<br><br>" +
                    "Thank you for placing order at Twamashrita Food. We would happy to serve you soon.<br><br> " +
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
                      "Order Placed.",
                      null
                    );
                  }
                });
              } else {
                sendResponse.to_user(
                  res,
                  200,
                  null,
                  "Order Placed.",
                  null
                );
              }

            })
            .catch(function (error) {
              console.error(error);
            });










          //start




          //end
        }
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  bulkPhonepePaymentDataSave: async (req, res) => {
    try {
      var customerExpectationDate = []
      var cartDataList = JSON.parse(req.body.cartDataList);
      var intentData = JSON.parse(req.body.intentData)
      var addressData = JSON.parse(req.body.addressData)
      var statusType = req.body.statusType;
      var orderIsExistOrNOt = await db.advanceOrder.findOne({ orderId: intentData.orderId });
      customerExpectationDate = JSON.parse(intentData.customerExpectationDate)
      if (orderIsExistOrNOt) {
        //existed
      } else {

        var expectationDate = [];
        if (customerExpectationDate == []) {
          customerExpectationDate.push(new Date(intentData.estimatedDeliveryTime));//need to check after doing frontend code
        }

        expectationDate.push(new Date(intentData.estimatedDeliveryTime));


        var time = req.body.newdateTime;

        var orderStatusList = [];
        var orderStatusesList = [];

        orderStatusList.push({
          statusType: statusType,
          time: time,
          reasonForDelay: req.body.reasonForDelay
        });

        orderStatusesList.push({
          orderStatus: orderStatusList,
        });


        let saveOrder = {
          orderId: intentData.orderId,
          restaurant: intentData.restaurantId,
          deliveryAddress: addressData.addressId,
          bulkFoodItem: intentData.bulkFoodId,
          user: mongoose.Types.ObjectId(req.body.userId),
          paymentMethod: intentData.paymentMode,
          paidAmount: intentData.paidAmount,
          orderAmount: intentData.amount,
          orderStatuses: orderStatusesList,
          GST: intentData.GST,
          // status: statuses,//1,
          paymentStatus: 0,
          deliveryCharges: intentData.deliveryCharges ? intentData.deliveryCharges : 0,
          arrivalTime: new Date(),
          estimatedTime: new Date(intentData.estimatedDeliveryTime),
          customerExpectationDate: expectationDate,
        };
        let orderDetail = new db.advanceOrder(saveOrder);
        await orderDetail.save();
        //--------------Order details part end------------------------//
        if (orderDetail) {

          var restaurantOrderStatus = await db.advanceOrder.findOne({ _id: orderDetail._id }).populate({
            path: "user",
            select: [
              "name",
              "email",
              "phone"
            ],
          }).populate({
            path: "restaurant",
            select: [
              "name",
            ],
          });

          // var orderStatusList = restaurantOrderStatus.orderStatus;
          var statuses = [];

          for (var n = 0; n < restaurantOrderStatus.orderStatuses.length; n++) {
            statuses.push({
              orderStatusId: restaurantOrderStatus.orderStatuses[n]._id,
              status: 1
            });
          }

          var orderUpdate = await db.advanceOrder.findOneAndUpdate(
            {
              _id: orderDetail._id,
            },
            {
              $set: {
                statuses: statuses,
              },
            },
            { new: true }
          );

          var otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false, lowerCaseAlphabets: false });
          var supportTeam = 'Twamashrita Food';
          var trackUrl = 'https://twamashrita.com';//https://twamashrita.com/order/tracking?orderId=' + orderDetail._id;
          var msg = `Dear ${restaurantOrderStatus.user.name}, Your Order is placed . Thank you for placing order at ${supportTeam}. We would happy to serve you soon.Track your order ${trackUrl} Thanks and Regards SDM Team`;
          var now = Date.now();
          var time = now + parseInt("10") * 60 * 1000; /24 hrs in ms/
          const options = {
            method: 'POST',
            url: 'https://msgn.mtalkz.com/api',//'http://msg.mtalkz.com/V2/http-api-post.php',
            headers: {
              accept: 'application/json',
              'Content-Type': 'application/json',

            },
            data:
            {
              "apikey": "evIFhxEMHqtndhK0",
              "senderid": "SDMTWF",
              "number": restaurantOrderStatus.user.phone + ',8637272271,7325945643',//"restaurantOrderStatus.user.phone",
              "message": msg,
              "format": "json"
            }

          };



          axios
            .request(options)
            .then(function (response) {

              var otpWithTimestamp = {
                OTP: otp,
                timestamp: time
              }
              var combined = { ...otpWithTimestamp, ...response.data };
              if (combined.message == 'You have insufficient credit' || combined.message == 'Invalid Api Key') {

                var arrayUsersMail = ['deep.dw@gmail.com', 'rajarajaindia48@gmail.com']

                var ccemailId = arrayUsersMail.join(', ');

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
                  bcc: ccemailId,
                  subject: "Order Placed",
                  text:
                    "Thank you for ordering",
                  html:
                    "Dear " +
                    restaurantOrderStatus.user.name +
                    ",<br><br>" +
                    "Your Order is placed<br><br>" +
                    "Thank you for placing order at Twamashrita Food. We would happy to serve you soon.<br><br> " +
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
                      "Order Placed.",
                      null
                    );
                  }
                });
              } else {
                sendResponse.to_user(
                  res,
                  200,
                  null,
                  "Order Placed.",
                  null
                );
              }

            })
            .catch(function (error) {
              console.error(error);
            });
        }
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addRider: async (req, res) => {
    try {
      var riderFind = await db.rider.findOne({ email: req.body.email })

      if (riderFind) {
        sendResponse.to_user(
          res,
          201,
          null,
          "Already Existed.",
          riderFind
        );

      } else {

        var profilePicture = [];
        var DocUpload = [];
        var imageArray = req.files;
        var image;
        var i = 0;
        var j = 0;
        if (imageArray["DocUpload"]) {
          imageArray["DocUpload"].forEach((txt) => {
            if (txt["mimetype"] == "text/plain" ||
              txt["mimetype"] ==
              "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
              txt["mimetype"] == "application/msword" ||
              txt["mimetype"] == "application/pdf") {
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
        var locationData = {
          // address: restaurantDetailsData.areaName,
          latitude: req.body.latitude,
          longitude: req.body.longitude,

        }
        var pointDataSuccess = await db.point({ coordinates: locationData });
        await pointDataSuccess.save();
        if (pointDataSuccess) {
          var data = {
            accountNo: req.body.accountNo,
            accountType: req.body.accountType,
            ifscCode: req.body.ifscCode,
          };
          var bankDetails = new db.bankDetails(data);
          await bankDetails.save();
        }

        var fileStorageDataValue = {
          // fileCategory: bankPassbookUpload[0].fileType,
          fileType: DocUpload[0].fileType,
          fileName: DocUpload[0].filename,
          filePath: DocUpload[0].text
        }
        var fileStorageDataValueDataSuccess = await db.fileStorage(fileStorageDataValue);
        await fileStorageDataValueDataSuccess.save();

        if (bankDetails) {
          var data = {
            name: req.body.name,
            email: req.body.email,
            password: req.body.password,
            phone: req.body.phone,
            addharNo: req.body.addharNo,
            address: req.body.address,
            accountNo: req.body.accountNo,
            accountType: req.body.accountType,
            ifscCode: req.body.ifscCode,
            image: profilePicture[0].Image,
            bankDetails: bankDetails._id,
            location: pointDataSuccess._id,
            drivingLicense: fileStorageDataValueDataSuccess._id
          };
          var rider = new db.rider(data);
          await rider.save();
        }

        if (rider) {
          sendResponse.to_user(
            res,
            200,
            null,
            "Submitted",
            rider
          );
        } else {
          sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", rider);
        }
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  createRiderAccount: async (req, res) => {
    try {
      var riderFind = await db.rider.findOne({ email: req.body.email })

      if (riderFind) {
        sendResponse.to_user(
          res,
          201,
          null,
          "Already Existed.",
          riderFind
        );

      } else {
        var otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false, lowerCaseAlphabets: false });
        var msg = `Dear ${req.body.name}, Your One Time OTP is ${otp} which is only valid for 10-minutes. Don't disclose the OTP with anybody for security reasons. Thanks and Regards SDM`;
        var now = Date.now();
        var time = now + parseInt("10") * 60 * 1000; /24 hrs in ms/
        const options = {
          method: 'POST',
          url: 'https://msgn.mtalkz.com/api',//'http://msg.mtalkz.com/V2/http-api-post.php',
          headers: {
            accept: 'application/json',
            'Content-Type': 'application/json',

          },
          data:
          {
            "apikey": "evIFhxEMHqtndhK0",
            "senderid": "SDMTWF",
            "number": req.body.phone,//"+917325945643",
            "message": msg,
            "format": "json"
          }

        };

        axios
          .request(options)
          .then(function (response) {

            var otpWithTimestamp = {
              OTP: otp,
              timestamp: time
            }
            var combined = { ...otpWithTimestamp, ...response.data };
            if (combined.message == 'You have insufficient credit' || combined.message == 'Invalid Api Key') {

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
                subject: "Your OTP",
                text: "Your OTP",
                html:
                  "Dear " +
                  req.body.name +
                  ",<br>" + "Your One Time OTP is " + combined.OTP + " which is only valid for 10-minutes. Don't disclose the OTP with anybody for security reasons.<br><br>" +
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
            } else {
              sendResponse.to_user(
                res,
                200,
                null,
                combined,
                "OTP Sent to Your Mobile Number"
              );
            }

          })
          .catch(function (error) {
            console.error(error);
          });
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getMyOrder: async (req, res) => {
    try {
      var dateWiseFilter = new Date().getFullYear() - 1;
      if (req.query.limit == dateWiseFilter) {
        req.query.limit = 10;
        var searchYear = dateWiseFilter;
      } else {
        req.query.limit = req.query.limit;
        var searchYear = Number(new Date().getFullYear());

      }

      var filter = {
        user: req.query.userId,
      };


      var options = {
        populate: [
          {
            path: "restaurant",
            select: [
              "name",
              "description",
              "totalAveargeReview",
              "image",
              "area",
              "address",
              "deliveryCharges",
              "reviewData",
              "username",
              "openTime",
              "closeTime",
            ],
          },
          {
            path: "deliveryAddress",
            select: [
              "location",
              "deliveryAddress",
              "details",
              "label",
            ],
          }, {
            path: "orderItem",
            select: [
              "title",
              "item",
              "description",
              "price",
              "dicountedPrice",
              "image",
              "index",
              "isActive",
              "discountPercentage",
              "quantity",
             

            ],
          },
          {
            path: "orderItem.item",
            select: [
              "typeOfFood",
            ],
          },
          
          {
            path: "user",
            select: [
              "name",
              "email",
              "role",
              "phone",
              "isActive"
            ],
          },
          {
            path: "rider",
            select: [
              "name",
              "phone",
              "email",
              "image"
            ],
          },
        ],
        lean: true,
        page: parseInt(req.query.limit) / 10,
        limit: req.query.limit,
        sort: { createdAt: -1 },
      };

      var obj = await db.order.paginate(filter, options);

      for await (const file of obj.docs) {
        var savingPriceList = [];
        for (orderItem of file.orderItem) {
          if (orderItem["_id"].toString()) {
          var findItemDetails = await db.item.findOne({_id:orderItem.item.toString()});
          orderItem["typeOfFood"] = findItemDetails._doc.typeOfFood;
           orderItem["totalAveargeReview"] = findItemDetails._doc.totalAveargeReview;
          savingPriceList.push(Number(orderItem.price) - Number(orderItem.dicountedPrice))
          }
        }
        var sumNumberOfSavingPrice = savingPriceList.reduce((acc, cur) => acc + cur, 0);

        file["itemTotalSavingPrice"] = sumNumberOfSavingPrice.toFixed(2);
        file["itemStatusLength"] = file.orderStatuses[0].orderStatus.length;
        file["findFssaiDetails"] = findFssaiDetails;
        for (restaurantDetails of file.restaurant) {
          if (restaurantDetails["_id"].toString()) {
            var findFssaiDetails = await db.fssaiDetails.findOne({restaurantId:restaurantDetails._id.toString()});
            restaurantDetails["fssaiDetails"] = findFssaiDetails._doc;
            var findOwnerDetails = await db.ownerData.findOne({restaurants:restaurantDetails._id.toString()});
            restaurantDetails["mobileNumber"] = findOwnerDetails._doc.ownerNumber;

            // file["favouriteStatus"] = 1;
          }

        }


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
          obj.docs
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getRiderMyOrder: async (req, res) => {
    try {
      var dateWiseFilter = new Date().getFullYear() - 1;
      if (req.query.limit == dateWiseFilter) {
        req.query.limit = 10;
        var searchYear = dateWiseFilter;
      } else {
        req.query.limit = req.query.limit;
        var searchYear = Number(new Date().getFullYear());

      }

      if (req.query.statusType == 'Pending Delivered') {
        var filter = {
          rider: req.query.riderId,
          status: 6,
          // $or: [
          //   {
          //     status: 1,
          //   },
          //   {
          //     status: 2,
          //   },
          //   {
          //     status: 3,
          //   },
          //   {
          //     status: 4,
          //   },
          //   {
          //     status: 5,
          //   },
          //   {
          //     status: 6,
          //   },
          // ],
        };
      } else if (req.query.statusType == 'Delivered') {
        var filter = {
          rider: req.query.riderId,
          // createdAt: { $eq: searchYear },
          status: 7,
        };
      } else {
        var filter = {
          rider: req.query.riderId,
        };
      }

      var options = {
        populate: [
          {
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
          },
          {
            path: "deliveryAddress",
            select: [
              "location",
              "deliveryAddress",
              "details",
              "label",
            ],
          }, {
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
          },
          {
            path: "user",
            select: [
              "name",
              "email",
              "role",
              "phone",
              "isActive"
            ],
          },
        ],
        lean: true,
        page: parseInt(req.query.limit) / 10,
        limit: req.query.limit,
        sort: { createdAt: -1 },
      };

      var obj = await db.order.paginate(filter, options);

      for await (const file of obj.docs) {
        var savingPriceList = [];
        for (orderItem of file.orderItem) {
          if (orderItem["_id"].toString()) {
            savingPriceList.push(Number(orderItem.price) - Number(orderItem.dicountedPrice))

            // file["favouriteStatus"] = 1;
          }

        }
        var sumNumberOfSavingPrice = savingPriceList.reduce((acc, cur) => acc + cur, 0);

        file["itemTotalSavingPrice"] = sumNumberOfSavingPrice.toFixed(2);
        file["itemStatusLength"] = file.orderStatuses[0].orderStatus.length;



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
          obj.docs
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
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
  getRiderListForAssign: async (req, res) => {
    try {
      var filter = {
        status: 1,
        isActive: true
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
  addProductReview: async (req, res) => {
    try {
      var uploadImages = [];
      var userReviewArray = [];
      var imageArray = req.files;
      var k = 0;
      if (imageArray["uploadImages"]) {
        imageArray["uploadImages"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            uploadImages.push({
              Image: img["path"],
              filename: img["filename"],
            });
            k++;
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
      userReviewArray.push({
        userReviewComment: req.body.userReviewComment,
        uploadImages: uploadImages,
        userId: req.body.userId,
        overallrating: req.body.overallrating,
        averageRating: req.body.overallrating,
      });
      let obj = {
        itemId: req.body.itemId,
        userReview: userReviewArray,
      };
      let update = {
        itemId: req.body.itemId,
        userReview: userReviewArray,
        averageRating: req.body.overallrating,

      };
      filter = { itemId: req.body.itemId, userId: req.body.userId };
      var check = await db.orderReview.findOne(filter);
      if (check) {
        var success = await db.orderReview.findOneAndUpdate(filter, update, {
          new: true,
        });
        if (success) {
          //star rating updated code start---
          let averageCount = await db.orderReview.find({
            itemId: req.body.itemId,
          });
          var rating = 0;
          var n = 0;
          for (var i = 0; i < averageCount.length; i++) {
            rating = rating + parseFloat(averageCount[i].averageRating);
            n++;
          }
          ratingCount = ((rating / n).toFixed(1));
          let count = await db.item.findOne({ _id: req.body.itemId });
          let countVlaue = count.reviewCount;
          var countIncrement = await db.item.findOneAndUpdate(
            { _id: req.body.itemId },
            {
              reviewCount: countVlaue + 1,
              totalAveargeReview: ratingCount,
            },
            {
              timestamps: false
            }
          );
        }

        sendResponse.to_user(
          res,
          200,
          null,
          "Product review updated successfully",
          countIncrement
        );


      } else {
        let orderReview = new db.orderReview(obj);
        let result = await orderReview.save();
        if (!result) {
          sendResponse.to_user(res, 400, null, "Review was not posted", null);
        } else {
          let averageCount = await db.orderReview.find({
            itemId: req.body.itemId,
          });
          var rating = 0;
          var n = 0;
          for (var i = 0; i < averageCount[0].userReview.length; i++) {
            rating = rating + parseFloat(averageCount[0].userReview[i].overallrating);
            n++;
          }
          ratingCount = ((rating / n).toFixed(1));
          let count = await db.item.findOne({ _id: req.body.itemId });
          let countVlaue = count.reviewCount;
          var countIncrement = await db.item.findOneAndUpdate(
            { _id: req.body.itemId },
            {
              reviewCount: countVlaue + 1,
              totalAveargeReview: ratingCount,

            },
            {
              timestamps: false,
            }
          );
          sendResponse.to_user(
            res,
            200,
            null,
            "Product review added successfully",
            obj
          );
        }
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },

  getProductReviewById: async (req, res) => {
    try {
      let filter = { itemId: req.query.itemId };
      let obj = await db.orderReview.findOne(filter)
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "Content get successfully", obj);
      } else {
        sendResponse.to_user(res, 400, null, "No Such content", null);
      }

    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  deleteAddress: async (req, res) => {
    try {
      var addressId;
      addressId = req.body.addressId;
      var userAddressList = [];

      var filterResult = await db.address.findByIdAndUpdate(
        { _id: addressId },
        { status: 0, selected: false },
        {
          new: true,
        }
      );
      // if (filterResult != "") {
      //   var userId = await db.user.findOne(
      //     { _id: req.body.userId },
      //   );

      // for (var i = 0; i < userId.address.length; i++) {
      //   if (userId.address[i] != addressId) {
      //     userAddressList.push(userId.address[i]);

      //   }

      // }
      // const update = {
      //   address: userAddressList,

      // };
      // var updatedUserAddress = await db.user.findByIdAndUpdate({ _id: req.body.userId }, update, {
      //   new: true,
      // });

      if (filterResult != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "Deleted",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          404,
          "NO_CONTENT",
          "No story found with this id",
          null
        );
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getMyOrderDetails: async (req, res) => {
    try {
      var filter = {
        _id: req.query.orderId,
      };
      var obj = await db.order.findById(filter).populate({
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
        path: "deliveryAddress",
        select: [
          "location",
          "deliveryAddress",
          "details",
          "label",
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
  riderLogin: async (req, res) => {
    try {
      var condition = {
        email: req.body.email,
        password: req.body.password,
        // status: 1
      };
      var options = {
        select: [
          "name",
          "_id",
          "email",
          "role",
          "phone",
          "password",
          "address",
          "status"
        ],
        populate: [
          {
            path: "role",
            select: [
              "role",
              "roleName",
              "roleNote",
              "previledge",
            ],
          },


        ],
        lean: true,
        page: parseInt(req.query.page) || 1,
        limit: 20,
        sort: { createdAt: -1 },
      };
      var riderData = await db.rider.paginate(condition, options);
      if (riderData.docs.length > 0/* campaignerUserId */) {
        sendResponse.to_user(res, 200, null, "Login successfully!!", {
          riderData: {
            email: riderData.docs[0].email,
            riderId: riderData.docs[0]._id,
            role: riderData.docs[0].role,
            phone: riderData.docs[0].phone,
            password: riderData.docs[0].password,
            name: riderData.docs[0].name,
            status: riderData.docs[0].status,
            // userBillingAddress: userData.billingAddress,
            // userShippingAddress: userData.shippingAddress,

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
  riderForgotPass: async (req, res) => {
    try {
      var condition = {
        email: req.body.email,
        // status: 1,
      };
      var riderData = await db.rider.findOne(condition);
      if (!riderData) {
        sendResponse.to_user(res, 400, null, "Email ID doesn't Exist", null);
      } else {
        var otpExpiryTime = 10
        var now = Date.now();
        var time =
          now + otpExpiryTime * 60 * 1000; /24 hrs in ms/
        var otpGen = random(999999, 111111); // random integer between 10 and 50
        riderData.otp = otpGen;
        riderData.otpExpireTime = time;
        riderData.verifyOtp = true;
        await riderData.save();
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
          to: req.body.email,
          subject: "Account Recover Password",
          text:
            "Hey Please use the code" +
            otpGen +
            "It is only valid for " + otpExpiryTime +
            " minutes.",
          html:
            "Dear " +
            riderData.name +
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
  riderGetOtpTime: async (req, res) => {
    try {
      var emailOfUser = await db.rider.find({ email: req.query.id });
      var optTime = emailOfUser[0].otpExpireTime;
      if (emailOfUser != "") {
        sendResponse.to_user(res, 200, null, "rider get successfully", optTime);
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
  riderVerifyOtp: async (req, res) => {
    try {
      var condition = {
        email: req.body.email,
      };
      var riderData = await db.rider.findOne(condition);
      if (!riderData) {
        sendResponse.to_user(res, 400, null, "Email ID doesn't Exist", null);
      } else if (riderData.otp != req.body.otp) {
        sendResponse.to_user(res, 202, null, " Invalid OTP", null);
      } else {
        riderData.verifyOtp = true;
        await riderData.save();

        sendResponse.to_user(res, 200, null, "OTP verified successfully", null);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  riderResetPassword: async (req, res) => {
    try {
      if (req.body.newPassword == req.body.confirmPassword) {
        var success = await db.rider.findOne({
          email: req.body.email,
          verifyOtp: true,
        });
        if (!success) {
          sendResponse.to_user(res, 400, null, "Email ID doesn't Exist", null);
        } else {
          await db.rider.findOneAndUpdate(
            {
              email: req.body.email,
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
  updateRiderProfile: async (req, res) => {
    try {
      var profilePicture = [];
      var DocUpload = [];
      var imageArray = req.files;
      var filePath;
      var i = 0;
      var j = 0;
      if (imageArray["DocUpload"]) {
        imageArray["DocUpload"].forEach((txt) => {
          if (txt["mimetype"] == "text/plain" ||
            txt["mimetype"] ==
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
            txt["mimetype"] == "application/msword" ||
            txt["mimetype"] == "application/pdf") {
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
      const filter = { _id: req.body.riderId };
      const update = {
        name: req.body.name,
        email: req.body.email,
        password: req.body.password,
        phone: req.body.phone,
        addharNo: req.body.addharNo,
        address: req.body.address,
        // DocUpload: req.body.DocUpload,
        image: filePath,
      };

      var ridersuccess = await db.rider.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (ridersuccess && DocUpload.length > 0) {
        var fileStorageUpdate = await db.fileStorage.findOneAndUpdate(
          {
            _id: ridersuccess.drivingLicense,
          },
          {
            $set: {
              fileType: DocUpload[0].fileType,
              fileName: DocUpload[0].filename,
              filePath: DocUpload[0].text
            },
          },
          { new: true }
        );
      }

      if (ridersuccess) {
        const bankfilter = { _id: req.body.bankDetails };
        const bankupdate = {

          accountNo: req.body.accountNo,
          accountType: req.body.accountType,
          ifscCode: req.body.ifscCode,

        };

        var banksuccess = await db.bankDetails.findByIdAndUpdate(bankfilter, bankupdate, {
          new: true,
        });
      }
      if (!ridersuccess) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "rider not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "rider updated successfully ",
          ridersuccess
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },

  getItemsList: async (req, res) => {
    try {
      var type = req.body.filterType;
      var userId;
      var filterData = {
        isActive: true,
        status: 1,
        $or: [
          {
            "city.name": {
              $regex: ".*" + req.body.city + ".*",
              $options: "si",
            },
          },

        ],

      }
      var restaurantFind = await db.restaurant.find(filterData).populate({
        path: "location",
        select: [
          "coordinates",

        ],
      });
      var restaurantList = [];
      var restaurantCompairIndexArray = [];
      var distanceList = [];
      var destinationsLatinute = '';

      for (var i = 0; i < restaurantFind.length; i++) {
        ///distance calculater code start
        if (type == 'Fast Delivery') {
          destinationsLatinute = destinationsLatinute + restaurantFind[i].location.coordinates.latitude + ',' + restaurantFind[i].location.coordinates.longitude + '|';

        }

        restaurantList.push(restaurantFind[i]._id)

      }

      if (type == 'Fast Delivery') {

        if (destinationsLatinute != '' || req.body.address) {

          var finalDestination = destinationsLatinute.substring(0, destinationsLatinute.length - 1)
          var originAddress = req.body.address;
          var config = {
            method: 'get',
            url: `https://maps.googleapis.com/maps/api/distancematrix/json?departure_time=now&mode=driving&origins=${originAddress}&destinations=${finalDestination}&units=metric&key=AIzaSyBKCEYxS3zsHKPjkRADNO6FZqAXU9twzKQ`,
            headers: {}
          };

          axios(config)
            .then(async function (response) {


              var distanceList = response.data.rows[0].elements;
              for (var k = 0; k < distanceList.length; k++) {
                var distanceInKm = distanceList[k].distance.text.substring(0, distanceList[k].distance.text.length - 3)
                if (Number(distanceInKm) < 5) {
                  restaurantCompairIndexArray.push(k);
                }
              }
              var restaurantFind = await db.restaurant.find(filterData).populate({
                path: "location",
                select: [
                  "coordinates",

                ],
              });
              var finalRestaurantList = [];
              for (var m = 0; m < restaurantCompairIndexArray.length; m++) {
                for (var i = 0; i < restaurantFind.length; i++) {

                  if (restaurantCompairIndexArray[m] == i) {
                    finalRestaurantList.push(restaurantFind[i]._id)

                  }
                }

              }
              var filter = {
                isActive: true,
                restaurantId: { $in: finalRestaurantList }

              }
              const option = { userId: req.body.userId };
              var favourite = await db.favourite.find(option);


              var options = {
                populate: [
                  {
                    path: "restaurantId",
                    select: [
                      "name",
                      "image",
                      "address",
                      "location",
                      "area",
                    ],
                  },

                ],
                lean: true,
                page: parseInt(req.query.page) || 1,
                limit: 1000,
                sort: { createdAt: -1 },
              };
              var obj = await db.item.paginate(filter, options);
              //}
              if (obj.docs != "") {
                var findFromDBList = obj.docs;
                for await (const file of findFromDBList) {
                  for (fav of favourite) {
                    if (fav["itemId"].toString() == file["_id"].toString()) {
                      file["favouriteStatus"] = 1;
                    }

                  }

                }

                sendResponse.to_user(
                  res,
                  200,
                  null,
                  "get successfully",
                  findFromDBList
                );
              } else {
                sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", findFromDBList);
              }

            }).catch(function (error) {
              console.error(error);
              return error.message;
            })
        }



      } else {
        if (type == 'All') {

          var filter = {
            isActive: true,
            restaurantId: { $in: restaurantList }

          }

        } else if (type == 'New Food') {
          var filter = {
            isActive: true,
            restaurantId: { $in: restaurantList }

          }
        } else if (type == 'Rating') {
          var filter = {
            isActive: true,
            restaurantId: { $in: restaurantList },
            "totalAveargeReview": { $gte: 4 }
          }
        } else if (type == 'Pure veg') {
          var filter = {
            isActive: true,
            restaurantId: { $in: restaurantList },
            "typeOfFood": 'Veg'

          }
        } else if (type == 'Offers') {
          var filter = {
            isActive: true,
            restaurantId: { $in: restaurantList },
            "discountPercentage": { $gte: 40 }

          }
        } else if (type == 'price-between') {
          var filter = {
            isActive: true,
            restaurantId: { $in: restaurantList },
            $and: [
              {
                "price": { $gte: 100 }
              },
              {
                "price": { $lte: 200 }
              }
            ]
          }
        } else if (type == 'price-lessthan') {
          var filter = {
            isActive: true,
            restaurantId: { $in: restaurantList },
            price: { $lte: 100 }

          }
        }


        const option = { userId: req.body.userId };
        var favourite = await db.favourite.find(option);


        var options = {
          populate: [
            {
              path: "restaurantId",
              select: [
                "name",
                "image",
                "address",
                "location",
                "area",
              ],
            },

          ],
          lean: true,
          page: parseInt(req.query.page) || 1,
          limit: 1000,
          sort: { createdAt: -1 },
        };
        var obj = await db.item.paginate(filter, options);
        //}
        if (obj.docs != "") {
          var findFromDBList = obj.docs;
          for await (const file of findFromDBList) {
            for (fav of favourite) {
              if (fav["itemId"].toString() == file["_id"].toString()) {
                file["favouriteStatus"] = 1;
              }

            }

          }

          sendResponse.to_user(
            res,
            200,
            null,
            "get successfully",
            findFromDBList
          );
        } else {
          sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", findFromDBList);
        }
      }


    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },

  riderOrderOtp: async (req, res) => {
    try {
      var supportTeam = 'Twamashrita Food'
      var otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false, lowerCaseAlphabets: false });
      var msg = `Dear ${req.body.fullName} Your OTP is ${otp} which is only valid for 10-minutes. Please use within the time limit to complete the ordering process. For any queries, please contact our support team ${supportTeam} Thanks and Regards SDM Team`;
      var now = Date.now();
      var time = now + parseInt("10") * 60 * 1000; /24 hrs in ms/
      const options = {
        method: 'POST',
        url: 'https://msgn.mtalkz.com/api',//'http://msg.mtalkz.com/V2/http-api-post.php',
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',

        },
        data:
        {
          "apikey": "evIFhxEMHqtndhK0",
          "senderid": "SDMTWF",
          "number": req.body.mobileNumber,//"+917325945643",
          "message": msg,
          "format": "json"
        }

      };

      axios
        .request(options)
        .then(function (response) {

          var otpWithTimestamp = {
            OTP: otp,
            timestamp: time
          }
          var combined = { ...otpWithTimestamp, ...response.data };
          if (combined.message == 'You have insufficient credit' || combined.message == 'Invalid Api Key') {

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
              subject: "Your OTP",
              text: "Your OTP",
              html:
                "Dear " +
                req.body.fullName +
                ",<br>" + "Your One Time OTP is " + combined.OTP + " which is only valid for 10-minutes. Don't disclose the OTP with anybody for security reasons.<br><br>" +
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
          } else {
            sendResponse.to_user(
              res,
              200,
              null,
              combined,
              "OTP Sent to Your Mobile Number"
            );
          }

        })
        .catch(function (error) {
          console.error(error);
        });

    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },

  restaurantEnableButton: async (req, res) => {
    try {
      const filter = {
        _id: req.body.restautantId,
      };
      const filterOne = {
        isActive: req.body.isActive
      };
      var success = await db.restaurant.findOneAndUpdate(filter, filterOne);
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
  getRestaurantList: async (req, res) => {
    try {
      var filter = {
        status: 1,
        isActive: true,
        $or: [
          {
            "city.name": {
              $regex: ".*" + req.query.city + ".*",
              $options: "si",
            },
          },

        ],
      };
      var restaurantFind = await db.restaurant.find(filter);


      restaurantArray = [];
      // restaurantArray.push({
      //   id: 'All',
      //   text: 'All',

      // });
      for (var i = 0; i < restaurantFind.length; i++) {
        restaurantArray.push({
          id: restaurantFind[i]._id,
          text: restaurantFind[i].name,
          selectedRestaurant: true

        });
      }
      var result = restaurantArray;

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


      // if (restaurantFind != "") {
      //   sendResponse.to_user(
      //     res,
      //     200,
      //     null,
      //     "get successfully",
      //     restaurantFind
      //   );
      // } else {
      //   sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      // }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getAdvanceBookingProduct: async (req, res) => {
    try {

      var filterData = {
        isActive: true,
        status: 1,
        _id: req.body.restaurantId,
        $or: [
          {
            "city.name": {
              $regex: ".*" + req.body.city + ".*",
              $options: "si",
            },
          },

        ],

      }

      var restaurantDetails = await db.restaurant.find(filterData);

      if (req.body.typeOfFood == 'Veg' || req.body.typeOfFood == 'Non-Veg') {
        var filter = {
          "typeOfFood": req.body.typeOfFood,
          "restaurantId": req.body.restaurantId,
          "thaliFood": true,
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
          "thaliFood": true,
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
          "discountPercentage",
          "restaurantId",
          "description",
          "image",
          "variation",
          "index",
          "isActive",
          "price",
          "typeOfFood",
          "thaliFood",
          "preparationTime"
        ],
      });

      var SubCategoryLst = [];
      if (findFromItemCategoryList.length > 0 && req.body.searchKeyword == '') {
        for (var j = 0; j < findFromItemCategoryList.length; j++) {
          SubCategoryLst.push(findFromItemCategoryList[j].subCategoryId);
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
        for (var j = 0; j < subCategoryList.length; j++) {
          SubCategoryLst.push(subCategoryList[j].subCategoryId);
        }

      }

      if (findFromItemCategoryList != "") {
        sendResponse.to_user(res, 200, null, "get successfully", {
          restaurantDetails: restaurantDetails,
          itemDetils: findFromItemCategoryList,
          subCategoryList: SubCategoryLst,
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
          restaurantDetails: restaurantDetails,
          itemDetils: findFromItemCategoryList,
          subCategoryList: SubCategoryLst,
        });
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getAddToCardUserAdressToRestaurantDistance: async (req, res) => {
    try {

      var restaurantFind = await db.restaurant.findOne({ _id: req.body.restaurantId }).populate({
        path: "location",
        select: [
          "coordinates",
        ],
      });
      var destinationsLatinute = restaurantFind.location.coordinates.latitude + ',' + restaurantFind.location.coordinates.longitude;

      if (destinationsLatinute != '' || req.body.address) {

        var originAddress = req.body.address;
        var config = {
          method: 'get',
          url: `https://maps.googleapis.com/maps/api/distancematrix/json?departure_time=now&mode=driving&origins=${originAddress}&destinations=${destinationsLatinute}&units=metric&key=AIzaSyBKCEYxS3zsHKPjkRADNO6FZqAXU9twzKQ`,
          headers: {}
        };

        axios(config)
          .then(async function (response) {
            var distanceList = response.data.rows[0].elements;
            for (var k = 0; k < distanceList.length; k++) {
              var distanceInMin = distanceList[k].duration_in_traffic.text.substring(0, distanceList[k].duration_in_traffic.text.length - 5)
              var distanceInMin = distanceList[k].duration_in_traffic.text.substring(0, distanceList[k].duration_in_traffic.text.length - 5)
              var distanceKM = distanceList[k].distance.text
            }
            if (restaurantFind.openTime) {
              var time = restaurantFind.openTime;
              var hours = Number(time.substring(0, restaurantFind.openTime.length - 6));
              var minutes = 0;
              var AMPM = time.slice(-2);
              if (AMPM == "PM" && hours < 12) hours = hours + 12;
              if (AMPM == "AM" && hours == 12) hours = hours - 12;
              var sHours = hours.toString();
              var sMinutes = minutes.toString();
              if (hours < 10) sHours = "0" + sHours;
              if (minutes < 10) sMinutes = "0" + sMinutes;
              var openTime = sHours;
            }
            if (restaurantFind.closeTime) {
              var time = restaurantFind.closeTime;
              var hours = Number(time.substring(0, restaurantFind.openTime.length - 6));
              var minutes = 0;
              var AMPM = time.slice(-2);
              if (AMPM == "PM" && hours < 12) hours = hours + 12;
              if (AMPM == "AM" && hours == 12) hours = hours - 12;
              var sHours = hours.toString();
              var sMinutes = minutes.toString();
              if (hours < 10) sHours = "0" + sHours;
              if (minutes < 10) sMinutes = "0" + sMinutes;
              var closeTime = sHours;
            }
            var restaurantDetailsWithDistanceMin = {
              "distanceMin": Number(distanceInMin),
              "restarantCloseTime": Number(closeTime),
              "restaurantOpenTime": Number(openTime),
              "distanceKM": distanceKM,
            }
            if (restaurantDetailsWithDistanceMin) {

              sendResponse.to_user(
                res,
                200,
                null,
                "get successfully",
                restaurantDetailsWithDistanceMin
              );
            } else {
              sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", restaurantDetailsWithDistanceMin);
            }

          }).catch(function (error) {
            console.error(error);
            return error.message;
          })
      }

    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getUserReview: async (req, res) => {
    try {

      var obj = await db.orderReview
        .find({
          "userReview.userId": req.query.userId
        }).populate({
          path: "itemId",
          select: [
            "title",
            "totalAveargeReview",
            "discountPercentage",
            "restaurantId",
            "description",
            "image",
            "variation",
            "index",
            "isActive",
            "price",
            "typeOfFood",
            "thaliFood",
            "preparationTime"
          ],
        });

      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "Content get successfully",
          obj
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          "NO_CONTENT",
          "No Data Avilable",
          obj
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getFavRestuarant: async (req, res) => {
    try {

      var obj = await db.favRestuarant
        .find({
          userId: req.query.userId,
        }).populate({
          path: "restaurantId",
          select: [
            "name",
            "image",
            "address",
            "totalAveargeReview"

          ],
        })

      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "Content get successfully",
          obj
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          "NO_CONTENT",
          "No Data Avilable",
          obj
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  deleteFavResturant: async (req, res) => {
    try {
      var success = await db.favRestuarant.findByIdAndRemove(req.params.id);
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Restuarant not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Restuarant Deleted Successfully",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  favRestuarant: async (req, res) => {

    try {
      const filter = {
        restaurantId: req.body.restaurantId,
        userId: req.body.userId,
      };

      var obj = await db.favRestuarant.findOne(filter);
      if (!obj) {
        req.body.status = 1;
        var favRestuarant = new db.favRestuarant(req.body);
        await favRestuarant.save();
        sendResponse.to_user(
          res,
          200,
          null,
          "Added",
          favRestuarant
        );
      } else {
        const filter = {
          restaurantId: req.body.restaurantId,
          userId: req.body.userId,
        };
        var obj = await db.favRestuarant.findOne(filter);
        obj.status = 0;
        var success = await db.favRestuarant.deleteOne(filter);
        sendResponse.to_user(
          res,
          200,
          null,
          "Removed",
          obj
        );
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getResturantRelatedProductinUser: async (req, res) => {
    try {
      var favourite = [];
      if (req.body.userId) {
        const option = { userId: req.body.userId };
        favourite = await db.favourite.find(option);
      }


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

      var filterData = {
        isActive: true,
        status: 1,
        _id: req.body.restaurantId,
        $or: [
          {
            "city.name": {
              $regex: ".*" + req.body.city + ".*",
              $options: "si",
            },
          },

        ],

      }

      var restaurantDetails = await db.restaurant.find(filterData).populate({
        path: "location",
        select: [
          "coordinates",

        ],
      });
      // var distanceInKm;
      // var originAddress = req.body.address;
      // var finalDestination = restaurantDetails[0]._doc.location.coordinates.latitude + ',' + restaurantDetails[0]._doc.location.coordinates.longitude
      // var config = {
      //   method: 'get',
      //   url: `https://maps.googleapis.com/maps/api/distancematrix/json?departure_time=now&mode=driving&origins=${originAddress}&destinations=${finalDestination}&units=metric&key=AIzaSyBKCEYxS3zsHKPjkRADNO6FZqAXU9twzKQ`,
      //   headers: {}
      // };

      // axios(config)
      //   .then(async function (response) {

      //     var distanceList = response.data.rows[0].elements;
      //     distanceInKm = distanceList[0].distance.text

      //   }).catch(function (error) {
      //     console.error(error);
      //   })



      if (req.body.type == 'Sub-Category') {
        // var restaurantDetails = await db.restaurant.find({ _id: req.body.restaurantId });
        var getItemFind = await db.item.find({ restaurantId: req.body.restaurantId, isActive: true, });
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
            "discountPercentage",
            "restaurantId",
            "description",
            "image",
            "variation",
            "index",
            "isActive",
            "price",
            "typeOfFood",
            "thaliFood",
            "preparationTime",
            "priceAfterDiscount"
          ],
        });
      } else {

        if (req.body.typeOfFood == 'Veg' || req.body.typeOfFood == 'Non-Veg') {
          var filter = {
            "isActive": true,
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
            "isActive": true,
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
            "discountPercentage",
            "restaurantId",
            "description",
            "image",
            "variation",
            "index",
            "isActive",
            "price",
            "typeOfFood",
            "thaliFood",
            "preparationTime",
            "priceAfterDiscount"
          ],
        }).populate({
          path: "itemId.restaurantId",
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
        });
      }




      // var itemData = await db.item
      //   .find({
      //     restaurantId: req.query._id,
      //   }).populate({
      //     path: "restaurantId",
      //     select: [
      //       "name",
      //       "image",
      //       "address",
      //       "location",
      //       "area",
      //     ],
      //   })
      var SubCategoryLst = [];
      if (findFromItemCategoryList.length > 0 && req.body.searchKeyword == '') {
        // for (var j = 0; j < findFromItemCategoryList.length; j++) {
        //   SubCategoryLst.push(findFromItemCategoryList[j].subCategoryId);
        // }

        var finalSubcategoryList = [];


        for (var p = 0; p < findFromItemCategoryList.length; p++) {
          var restaurantDetailsFind = await db.restaurant.findById({ _id: findFromItemCategoryList[p].itemId.restaurantId }, {
            name: 1, description: 1, _id: 1, image: 1, area: 1, address: 1, deliveryCharges: 1, reviewData: 1, username: 1
          })
          findFromItemCategoryList[p].itemId._doc.restaurantId = restaurantDetailsFind._doc;


          for (fav of favourite) {
            if (fav["itemId"].toString() == findFromItemCategoryList[p].itemId._id.toString()) {
              findFromItemCategoryList[p].itemId._doc["favouriteStatus"] = 1;
            }

          }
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

        for (var p = 0; p < findFromItemCategoryList.length; p++) {
          var restaurantDetailsFind = await db.restaurant.findById({ _id: findFromItemCategoryList[p].itemId.restaurantId }, {
            name: 1, description: 1, _id: 1, image: 1, area: 1, address: 1, deliveryCharges: 1, reviewData: 1, username: 1
          })
          findFromItemCategoryList[p].itemId._doc.restaurantId = restaurantDetailsFind._doc;
          for (fav of favourite) {
            if (fav["itemId"].toString() == findFromItemCategoryList[p].itemId._id.toString()) {
              findFromItemCategoryList[p].itemId._doc["favouriteStatus"] = 1;
            }

          }


        }

        var getItemFind = await db.item.find({ "restaurantId": req.body.restaurantId, "isActive": true });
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

      // for await (const restaurant of restaurantDetails) {
      //   restaurant._doc["distanceKM"] = distanceInKm;
      // }
      if (findFromItemCategoryList != "") {
        sendResponse.to_user(res, 200, null, "get successfully", {
          restaurantDetails: restaurantDetails,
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
          restaurantDetails: restaurantDetails,
          itemDetils: findFromItemCategoryList,
          subCategoryList: SubCategoryLst,
        });
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getDistanceData: async (req, res) => {
    try {

      var filterData = {
        isActive: true,
        status: 1,
        _id: req.body.origin,
      }
      var restaurantDetails = await db.restaurant.find(filterData).populate({
        path: "location",
        select: [
          "coordinates",

        ],
      });
        
      var distanceData;
      var originAddress = restaurantDetails[0]._doc.location.coordinates.latitude + ',' + restaurantDetails[0]._doc.location.coordinates.longitude;
      

      var destinationLocation = req.body.destination;

      
      
      let destination = 
        destinationLocation.latitude + ","+
        destinationLocation.longitude
      
      var config = {
        method: 'get',
        url: `https://maps.googleapis.com/maps/api/distancematrix/json?departure_time=now&mode=driving&origins=${originAddress}&destinations=${destination}&units=metric&key=AIzaSyBKCEYxS3zsHKPjkRADNO6FZqAXU9twzKQ`,
        headers: {}
      };

      axios(config)
        .then(async function (response) {

          
          let data = response.data.rows;
          let elements = data[0].elements;
          let distanceData = elements[0];
          distanceInKm = distanceData.distance.text;
          

          duration = distanceData.duration.text;
          duration_in_traffic = distanceData.duration_in_traffic.text;

          if (data) {
            distanceData = {
              "distanceInKm" : distanceInKm,
              "duration": duration,
              "duration_in_traffic": duration_in_traffic
            }
            sendResponse.to_user(res, 200, null, "get successfully", distanceData);

          } else {
            sendResponse.to_user(res, 200, null, "No Data available", null);
          }

        }).catch(function (error) {
          console.error(error);
        })


    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getDistanceKmInResturant: async (req, res) => {
    try {

      var filterData = {
        isActive: true,
        status: 1,
        _id: req.body.restaurantId,
        $or: [
          {
            "city.name": {
              $regex: ".*" + req.body.city + ".*",
              $options: "si",
            },
          },

        ],

      }

      var restaurantDetails = await db.restaurant.find(filterData).populate({
        path: "location",
        select: [
          "coordinates",

        ],
      });
      var distanceInKm;
      var originAddress = req.body.address;
      var finalDestination = restaurantDetails[0]._doc.location.coordinates.latitude + ',' + restaurantDetails[0]._doc.location.coordinates.longitude
      var config = {
        method: 'get',
        url: `https://maps.googleapis.com/maps/api/distancematrix/json?departure_time=now&mode=driving&origins=${originAddress}&destinations=${finalDestination}&units=metric&key=AIzaSyBKCEYxS3zsHKPjkRADNO6FZqAXU9twzKQ`,
        headers: {}
      };

      axios(config)
        .then(async function (response) {

          var distanceResponse = response.data.rows[0].elements;
          distanceInKm = distanceResponse[0].distance.text;

          duration = distanceResponse[0].duration.text;
          duration_in_traffic = distanceResponse[0].duration_in_traffic.text;

          if (distanceResponse) {
            distanceData = {
              "distanceInKm" : distanceInKm,
              "duration": duration,
              "duration_in_traffic": duration_in_traffic
            }
            sendResponse.to_user(res, 200, null, "get successfully", distanceData);

          } else {
            sendResponse.to_user(res, 200, null, "No Data available", null);
          }

        }).catch(function (error) {
          console.error(error);
        })


    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getRestaurantInSubCategoryOnly: async (req, res) => {
    try {

      var type = req.body.filterType;
      var finalRestaurantList = [];
      req.body.city ? req.body.city : 'Bhubaneswar'
      var restaurantSearchList = req.body.restaurantSearchList;

      var itemListId = []
      findSubCategoryList = await db.itemCategories.find({ "subCategoryId": req.body.subCategoryId });
      for (var i = 0; i < findSubCategoryList.length; i++) {
        itemListId.push(findSubCategoryList[i].itemId);
      }

      if (type == 'All') {
        var itemFilter = {
          "isActive": true,
          "_id": { $in: itemListId },
          "city.name": {
            $regex: "\W*((?i)" + req.body.city + "(?-i))\W*",
            $options: "i"
          }
        };

      } else if (type == 'Fast Delivery') {
        var itemFilter = {
          isActive: true,
          restaurantId: { $in: restaurantSearchList },
        }
      } else if (type == 'Rating') {
        var itemFilter = {
          isActive: true,
          restaurantId: { $in: restaurantSearchList },
          "totalAveargeReview": { $gte: 4 },

        }
      } else if (type == 'Pure veg') {
        var itemFilter = {
          "isActive": true,
          "restaurantId": restaurantSearchList[k],
          "typeOfFood": 'Veg',
        }
      } else if (type == 'Offers') {
        var itemFilter = {
          "isActive": true,
          "restaurantId": restaurantSearchList[k],
          "discountPercentage": { $gte: 40 },

        }
      } else if (type == 'price-between') {
        var itemFilter = {
          "isActive": true,
          $and: [
            {
              "price": { $gte: 100 }
            },
            {
              "price": { $lte: 200 }
            }
          ],

        }
      } else if (type == 'price-lessthan') {
        var itemFilter = {
          "isActive": true,
          "restaurantId": restaurantSearchList[k],
          "price": { $lte: 100 },

        }

      }
      var itemAvailaleInThisRestaurant = await db.item.find(itemFilter).populate({
        path: "restaurantId",
        select: [
          "name",
          "description",
          "image",
          "area",
          "address",
          "deliveryCharges",
          "reviewData",
          "username",
          "totalAveargeReview",
          "discountPercentage",
          "isActive"
        ],
      })

      var restaurantIdList = []
      var itemLstId = [];
      if (itemAvailaleInThisRestaurant.length > 0) {
        for (var j = 0; j < itemAvailaleInThisRestaurant.length; j++) {
          if (itemAvailaleInThisRestaurant[j].restaurantId.isActive) {
            restaurantIdList.push(itemAvailaleInThisRestaurant[j].restaurantId);
            itemLstId.push(itemAvailaleInThisRestaurant[j]._id)
          }

        }

        var finalRestaurant = [];
        var finalRestaurantList = [];
        var destinationsLatinute = '';
        for (var k = 0; k < restaurantIdList.length; k++) {
          var restaurantFindDetails = await db.item.find({ restaurantId: restaurantIdList[k]._id, "_id": { $in: itemListId }, isActive: true }).populate({
            path: "restaurantId",
            select: [
              "name",
              "description",
              "image",
              "area",
              "address",
              "deliveryCharges",
              "reviewData",
              "username",
              "totalAveargeReview",
              "discountPercentage",
              "isActive"
            ],
          }).sort({ "discountPercentage": -1 }).limit(1);


          restaurantIdList[k]._doc.image = restaurantFindDetails[0].image;


          if (restaurantFindDetails[0]) {
            finalRestaurant.push([restaurantIdList[k], restaurantFindDetails[0].discountPercentage])
          }
        }
      }
      if (finalRestaurant) {
        for (var m = 0; m < finalRestaurant.length; m++) {
          if (m == 0) {
            finalRestaurantList.push(finalRestaurant[m])

          }
          var finalRest = loadDashItemFilter.filter(finalRestaurantList, x => x[0]._id.toString() === finalRestaurant[m][0]._id.toString());
          if (finalRest == 0) {
            finalRestaurantList.push(finalRestaurant[m])
          }

        }
      }

      if (type == 'Fast Delivery') {
        for (var r = 0; r < restaurantSearchList.length; r++) {
          var restaurantFind = await db.restaurant.findById({ _id: restaurantSearchList[r] }).populate({
            path: "location",
            select: [
              "coordinates",

            ],
          });
          destinationsLatinute = destinationsLatinute + restaurantFind.location.coordinates.latitude + ',' + restaurantFind.location.coordinates.longitude + '|';
        }
        if (destinationsLatinute != '' || req.body.address) {
          var restaurantCompairIndexArray = [];
          var finalDestination = destinationsLatinute.substring(0, destinationsLatinute.length - 1)
          var originAddress = req.body.address;
          var config = {
            method: 'get',
            url: `https://maps.googleapis.com/maps/api/distancematrix/json?departure_time=now&mode=driving&origins=${originAddress}&destinations=${finalDestination}&units=metric&key=AIzaSyBKCEYxS3zsHKPjkRADNO6FZqAXU9twzKQ`,
            headers: {}
          };

          axios(config)
            .then(async function (response) {


              var distanceList = response.data.rows[0].elements;
              for (var k = 0; k < distanceList.length; k++) {
                var distanceInKm = distanceList[k].distance.text.substring(0, distanceList[k].distance.text.length - 3)
                if (Number(distanceInKm) < 5) {
                  restaurantCompairIndexArray.push(k);
                }
              }
              var finalRestaurantList = [];
              for (var m = 0; m < restaurantCompairIndexArray.length; m++) {
                for (var i = 0; i < restaurantSearchList.length; i++) {
                  var itemAvailaleInThisRestaurant = await db.item.find({ restaurantId: restaurantSearchList[i] }).populate({
                    path: "restaurantId",
                    select: [
                      "name",
                      "description",
                      "image",
                      "area",
                      "address",
                      "deliveryCharges",
                      "reviewData",
                      "username",
                      "totalAveargeReview",
                      "discountPercentage"
                    ],
                  }).sort({ "discountPercentage": -1 }).limit(1);

                  if (restaurantCompairIndexArray[m] == i) {
                    if (itemAvailaleInThisRestaurant[0]) {
                      finalRestaurantList.push([itemAvailaleInThisRestaurant[0].restaurantId, itemAvailaleInThisRestaurant[0].discountPercentage])
                    }

                  }
                }
              }
              var favourite = [];
              if (req.body.userId != '') {
                const option = { userId: req.body.userId };
                favourite = await db.favRestuarant.find(option);
              }

              if (finalRestaurantList != "") {
                var findFromDBList = finalRestaurantList;
                for await (const file of findFromDBList) {
                  for (fav of favourite) {
                    if (fav["restaurantId"].toString() == file[0]["_id"].toString()) {
                      file[0]["favouriteStatus"] = 1;
                    }

                  }
                }
                sendResponse.to_user(
                  res,
                  200,
                  null,
                  "get successfully",
                  findFromDBList
                );
              } else {
                sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", finalRestaurantList);
              }

            }).catch(function (error) {
              console.error(error);
              return error.message;
            })
        }

      } else {
        var favourite = [];
        if (req.body.userId != '') {
          const option = { userId: req.body.userId };
          favourite = await db.favRestuarant.find(option);
        }

        if (finalRestaurantList != "") {
          var findFromDBList = finalRestaurantList;
          for await (const file of findFromDBList) {
            for (fav of favourite) {
              if (fav["restaurantId"].toString() == file[0]["_id"].toString()) {
                file[0]["favouriteStatus"] = 1;
              }
            }
          }
          sendResponse.to_user(
            res,
            200,
            null,
            "get successfully",
            findFromDBList
          );
        } else {
          sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", finalRestaurantList);
        }
      }


    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getRestaurantSearchListPage: async (req, res) => {
    try {
      var type = req.body.filterType;
      var finalRestaurantList = [];
      req.body.city ? req.body.city : 'Bhubaneswar'
      var restaurantSearchList = req.body.restaurantSearchList;


      var activeRestaurantFIlter = {
        status: 1,
        isActive: true,
        "city.name": {
          $regex: "\W*((?i)" + req.body.city + "(?-i))\W*",
          $options: "i",
        },


      };
      var restaurantFind = await db.restaurant.find(activeRestaurantFIlter);
      var restaurantIdList = []
      for (var i = 0; i < restaurantFind.length; i++) {
        restaurantIdList.push(restaurantFind[i]._id)

      }


      var itemListId = []
      var itemFilter = {
        "isActive": true,
        "restaurantId": { $in: restaurantIdList },

        "$or": [
          {
            "$or": [
              {
                "title": {
                  $regex: "\W*((?i)" + req.body.searchKeyword + "(?-i))\W*",
                  $options: "i"
                }
              }
            ]
          },
          // {
          //   "restaurantId": { $in: restaurantIdList },

          // }
        ]

      }

      findSubCategoryList = await db.item.find(itemFilter);
      for (var i = 0; i < findSubCategoryList.length; i++) {
        itemListId.push(findSubCategoryList[i]._id);
      }

      if (type == 'All') {
        var filter = {
          "_id": { $in: itemListId },
          "$or": [
            {
              "$or": [
                {
                  "title": {
                    $regex: "\W*((?i)" + req.body.searchKeyword + "(?-i))\W*",
                    $options: "i"
                  }
                }
              ]
            },
            {
              "isActive": true,

            }
          ]

        };

      } else if (type == 'Fast Delivery') {
        var filter = {
          "_id": { $in: itemListId },
          "$or": [
            {
              "$or": [
                {
                  "title": {
                    $regex: "\W*((?i)" + req.body.searchKeyword + "(?-i))\W*",
                    $options: "i"
                  }
                }
              ]
            },
            {
              "isActive": true,

            }
          ]

          // isActive: true,
          // restaurantId: { $in: restaurantSearchList },
          // $or: [
          //   {
          //     title: {
          //       $regex: ".*" + req.body.searchKeyword + ".*",
          //       $options: "si",
          //     },
          //   },
          //   {
          //     name: {
          //       $regex: ".*" + req.body.searchKeyword + ".*",
          //       $options: "si",
          //     },
          //   },



          // ],
        }
      } else if (type == 'Rating') {
        var filter = {
          "restaurantId": { $in: restaurantSearchList },
          "totalAveargeReview": { $gte: 4 },
          "$or": [
            {
              "$or": [
                {
                  "title": {
                    $regex: "\W*((?i)" + req.body.searchKeyword + "(?-i))\W*",
                    $options: "i"
                  }
                }
              ]
            },
            {
              "isActive": true,

            }
          ]
        }
      }
      if (type == 'Offers' || type == 'Pure veg' || type == 'price-between' || type == 'price-lessthan') {
        var itemAvailaleInThisRestaurant = await db.item.find(itemFilter).populate({
          path: "restaurantId",
          select: [
            "name",
            "description",
            "image",
            "area",
            "address",
            "deliveryCharges",
            "reviewData",
            "username",
            "totalAveargeReview",
            "discountPercentage"
          ],
        })

        var restaurantIdList = []
        var itemLstId = [];
        if (restaurantSearchList.length > 0) {
          var finalRestaurant = [];
          for (var k = 0; k < restaurantSearchList.length; k++) {
            if (type == 'Pure veg') {


              var itemFilter = {
                "restaurantId": restaurantSearchList[k],
                "typeOfFood": 'Veg',
                "$or": [
                  {
                    "$or": [
                      {
                        "title": {
                          $regex: "\W*((?i)" + req.body.searchKeyword + "(?-i))\W*",
                          $options: "i"
                        }
                      }
                    ]
                  },
                  {
                    "isActive": true,

                  }
                ]

              }
            } else if (type == 'Offers') {
              var itemFilter = {

                "restaurantId": restaurantSearchList[k],
                "discountPercentage": { $gte: 40 },
                "$or": [
                  {
                    "$or": [
                      {
                        "title": {
                          $regex: "\W*((?i)" + req.body.searchKeyword + "(?-i))\W*",
                          $options: "i"
                        }
                      }
                    ]
                  },
                  {
                    "isActive": true,

                  }
                ]

              }
            } else if (type == 'price-between') {
              var itemFilter = {
                restaurantId: restaurantSearchList[k],
                "$or": [
                  {
                    "$or": [
                      {
                        "title": {
                          $regex: "\W*((?i)" + req.body.searchKeyword + "(?-i))\W*",
                          $options: "i"
                        }
                      }
                    ]
                  },
                  {
                    "isActive": true,
                  }


                ],
                "$and": [
                  {
                    "price": { $gte: 100 }
                  },
                  {
                    "price": { $lte: 200 }
                  }
                ]

              }
            } else if (type == 'price-lessthan') {
              var itemFilter = {

                "restaurantId": restaurantSearchList[k],
                price: { $lte: 100 },
                "$or": [
                  {
                    "$or": [
                      {
                        "title": {
                          $regex: "\W*((?i)" + req.body.searchKeyword + "(?-i))\W*",
                          $options: "i"
                        }
                      }
                    ]
                  },
                  {
                    "isActive": true,

                  }
                ]

              }

            }
            var restaurantFindDetails = await db.item.find(itemFilter).populate({
              path: "restaurantId",
              select: [
                "name",
                "description",
                "image",
                "area",
                "address",
                "deliveryCharges",
                "reviewData",
                "username",
                "totalAveargeReview",
                "discountPercentage"
              ],
            }).sort({ "discountPercentage": -1 }).limit(1);
            if (restaurantFindDetails[0]) {
              finalRestaurant.push([restaurantFindDetails[0].restaurantId, restaurantFindDetails[0].discountPercentage])
            }
          }
          for (var m = 0; m < finalRestaurant.length; m++) {
            if (m == 0) {
              finalRestaurantList.push(finalRestaurant[m])

            }
            var finalRest = loadDashItemFilter.filter(finalRestaurantList, x => x[0]._id.toString() === finalRestaurant[m][0]._id.toString());
            if (finalRest == 0) {
              finalRestaurantList.push(finalRestaurant[m])
            }

          }
        }
      } else {
        var itemAvailaleInThisRestaurant = await db.item.find(filter).populate({
          path: "restaurantId",
          select: [
            "name",
            "description",
            "image",
            "area",
            "address",
            "deliveryCharges",
            "reviewData",
            "username",
            "totalAveargeReview"
          ],
        })

        var restaurantIdList = []
        var itemLstId = [];
        if (itemAvailaleInThisRestaurant.length > 0) {
          for (var j = 0; j < itemAvailaleInThisRestaurant.length; j++) {
            restaurantIdList.push(itemAvailaleInThisRestaurant[j].restaurantId);
            itemLstId.push(itemAvailaleInThisRestaurant[j]._id)
          }

          var finalRestaurant = [];
          var finalRestaurantList = [];
          var destinationsLatinute = '';
          for (var k = 0; k < restaurantIdList.length; k++) {
            var restaurantFindDetails = await db.item.find(
              {
                restaurantId: restaurantIdList[k]._id,
                $or: [
                  {
                    title: {
                      $regex: ".*" + req.body.searchKeyword + ".*",
                      $options: "si",
                    },
                  },
                  {
                    name: {
                      $regex: ".*" + req.body.searchKeyword + ".*",
                      $options: "si",
                    },
                  },



                ],
              }
            ).sort({ "discountPercentage": -1 }).limit(1);
            finalRestaurant.push([restaurantIdList[k]._doc, restaurantFindDetails[0].discountPercentage])

          }
          for (var m = 0; m < finalRestaurant.length; m++) {
            if (m == 0) {
              finalRestaurantList.push(finalRestaurant[m])

            }
            var finalRest = loadDashItemFilter.filter(finalRestaurantList, x => x[0]._id.toString() === finalRestaurant[m][0]._id.toString());
            if (finalRest == 0) {
              finalRestaurantList.push(finalRestaurant[m])
            }

          }
        }
      }

      if (type == 'Fast Delivery') {
        for (var r = 0; r < restaurantSearchList.length; r++) {
          var restaurantFind = await db.restaurant.findById({ _id: restaurantSearchList[r] }).populate({
            path: "location",
            select: [
              "coordinates",

            ],
          });
          destinationsLatinute = destinationsLatinute + restaurantFind.location.coordinates.latitude + ',' + restaurantFind.location.coordinates.longitude + '|';
        }
        if (destinationsLatinute != '' || req.body.address) {
          var restaurantCompairIndexArray = [];
          var finalDestination = destinationsLatinute.substring(0, destinationsLatinute.length - 1)
          var originAddress = req.body.address;
          var config = {
            method: 'get',
            url: `https://maps.googleapis.com/maps/api/distancematrix/json?departure_time=now&mode=driving&origins=${originAddress}&destinations=${finalDestination}&units=metric&key=AIzaSyBKCEYxS3zsHKPjkRADNO6FZqAXU9twzKQ`,
            headers: {}
          };

          axios(config)
            .then(async function (response) {


              var distanceList = response.data.rows[0].elements;
              for (var k = 0; k < distanceList.length; k++) {
                var distanceInKm = distanceList[k].distance.text.substring(0, distanceList[k].distance.text.length - 3)
                if (Number(distanceInKm) < 5) {
                  restaurantCompairIndexArray.push(k);
                }
              }
              var finalRestaurantList = [];
              for (var m = 0; m < restaurantCompairIndexArray.length; m++) {
                for (var i = 0; i < restaurantSearchList.length; i++) {
                  var itemAvailaleInThisRestaurant = await db.item.find({ restaurantId: restaurantSearchList[i] }).populate({
                    path: "restaurantId",
                    select: [
                      "name",
                      "description",
                      "image",
                      "area",
                      "address",
                      "deliveryCharges",
                      "reviewData",
                      "username",
                      "totalAveargeReview",
                      "discountPercentage"
                    ],
                  }).sort({ "discountPercentage": -1 }).limit(1);

                  if (restaurantCompairIndexArray[m] == i) {
                    if (itemAvailaleInThisRestaurant[0]) {
                      finalRestaurantList.push([itemAvailaleInThisRestaurant[0].restaurantId, itemAvailaleInThisRestaurant[0].discountPercentage])
                    }

                  }
                }
              }
              var favourite = [];
              if (req.body.userId != '') {
                const option = { userId: req.body.userId };
                favourite = await db.favRestuarant.find(option);
              }

              if (finalRestaurantList != "") {
                var findFromDBList = finalRestaurantList;
                for await (const file of findFromDBList) {
                  for (fav of favourite) {
                    if (fav["restaurantId"].toString() == file[0]["_id"].toString()) {
                      file[0]["favouriteStatus"] = 1;
                    }

                  }
                }
                sendResponse.to_user(
                  res,
                  200,
                  null,
                  "get successfully",
                  findFromDBList
                );
              } else {
                sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", finalRestaurantList);
              }

            }).catch(function (error) {
              console.error(error);
              return error.message;
            })
        }

      } else {
        var favourite = [];
        if (req.body.userId != '') {
          const option = { userId: req.body.userId };
          favourite = await db.favRestuarant.find(option);
        }

        if (finalRestaurantList != "") {
          var findFromDBList = finalRestaurantList;
          for await (const file of findFromDBList) {
            for (fav of favourite) {
              if (fav["restaurantId"].toString() == file[0]["_id"].toString()) {
                file[0]["favouriteStatus"] = 1;
              }

            }

          }
          sendResponse.to_user(
            res,
            200,
            null,
            "get successfully",
            findFromDBList
          );
        } else {
          sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", finalRestaurantList);
        }
      }
      // }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getItemForResturantRelatedProductinCart: async (req, res) => {
    try {
      var favourite = [];
      if (req.body.userId) {
        const option = { userId: req.body.userId };
        favourite = await db.favourite.find(option);
      }
      var filter = {
        "isActive": true,
        _id: { $nin: req.body.itemListId },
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

      var getItemFind = await db.item.find(filter).populate({
        path: "restaurantId",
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
      });

      for (var p = 0; p < getItemFind.length; p++) {

        for (fav of favourite) {
          if (fav["itemId"].toString() == getItemFind[p]._id.toString()) {
            getItemFind[p]._doc["favouriteStatus"] = 1;
          }

        }
      }
      if (getItemFind != "") {
        sendResponse.to_user(res, 200, null, "get successfully", getItemFind);

      } else {
        sendResponse.to_user(res, 200, null, "No Data available", getItemFind);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  addRestaurantReview: async (req, res) => {
    try {
      var uploadImages = [];
      var userReviewArray = [];
      var imageArray = req.files;
      var k = 0;
      if (imageArray["uploadImages"]) {
        imageArray["uploadImages"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            uploadImages.push({
              Image: img["path"],
              filename: img["filename"],
            });
            k++;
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
      userReviewArray.push({
        userReviewComment: req.body.userReviewComment,
        uploadImages: uploadImages,
        userId: req.body.userId,
        overallrating: req.body.overallrating,
        averageRating: req.body.overallrating,
      });
      let obj = {
        restaurantId: req.body.restaurantId,
        userReview: userReviewArray,
      };
      let update = {
        restaurantId: req.body.restaurantId,
        userReview: userReviewArray,
        averageRating: req.body.overallrating,

      };
      filter = { restaurantId: req.body.restaurantId, userId: req.body.userId };
      var check = await db.restaurantReview.findOne(filter);
      if (check) {
        var success = await db.restaurantReview.findOneAndUpdate(filter, update, {
          new: true,
        });
        if (success) {
          //star rating updated code start---
          let averageCount = await db.restaurantReview.find({
            restaurantId: req.body.restaurantId,
          });
          var rating = 0;
          var n = 0;
          for (var i = 0; i < averageCount.length; i++) {
            rating = rating + parseFloat(averageCount[i].averageRating);
            n++;
          }
          ratingCount = ((rating / n).toFixed(1));
          let count = await db.restaurant.findOne({ _id: req.body.restaurantId });
          let countVlaue = count.reviewCount;
          var countIncrement = await db.restaurant.findOneAndUpdate(
            { _id: req.body.restaurantId },
            {
              reviewCount: countVlaue + 1,
              totalAveargeReview: ratingCount,
            },
            {
              timestamps: false
            }
          );
        }

        sendResponse.to_user(
          res,
          200,
          null,
          "Restaurant review updated successfully",
          countIncrement
        );


      } else {
        let restaurantReview = new db.restaurantReview(obj);
        let result = await restaurantReview.save();
        if (!result) {
          sendResponse.to_user(res, 400, null, "Review was not posted", null);
        } else {
          let averageCount = await db.restaurantReview.find({
            restaurantId: req.body.restaurantId,
          });
          var rating = 0;
          var n = 0;
          for (var i = 0; i < averageCount[0].userReview.length; i++) {
            rating = rating + parseFloat(averageCount[0].userReview[i].overallrating);
            n++;
          }
          ratingCount = ((rating / n).toFixed(1));
          let count = await db.restaurant.findOne({ _id: req.body.restaurantId });
          let countVlaue = count.reviewCount;
          var countIncrement = await db.restaurant.findOneAndUpdate(
            { _id: req.body.restaurantId },
            {
              reviewCount: countVlaue + 1,
              totalAveargeReview: ratingCount,

            },
            {
              timestamps: false,
            }
          );
          sendResponse.to_user(
            res,
            200,
            null,
            "Restaurant review added successfully",
            obj
          );
        }
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getRestaurantReviewById: async (req, res) => {
    try {
      let filter = { restaurantId: req.query.restaurantId };
      let obj = await db.restaurantReview.findOne(filter)
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "Content get successfully", obj);
      } else {
        sendResponse.to_user(res, 400, null, "No Such content", null);
      }

    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  reOrder: async (req, res) => {
    try {

      req.body.city ? req.body.city : 'Bhubaneswar'
      var orderItemList = req.body.orderItemList;

      var itemListId = []
      var itemIsAvaileOrNot = 1;
      for (var i = 0; i < orderItemList.length; i++) {
        itemListId.push(orderItemList[i].item);
      }
      var itemAvailaleInThisRestaurant = await db.item.find({ _id: itemListId }).populate({
        path: "restaurantId",
        select: [
          "name",
          "description",
          "image",
          "area",
          "address",
          "deliveryCharges",
          "reviewData",
          "username",
          "totalAveargeReview",
          "discountPercentage",
          "isActive"
        ],
      })
      for (var k = 0; k < orderItemList.length; k++) {
        for (var j = 0; j < itemAvailaleInThisRestaurant.length; j++) {
          itemAvailaleInThisRestaurant[j]._doc["qty"] = orderItemList[k].quantity
          if (itemAvailaleInThisRestaurant[j].isActive == false) {
            itemIsAvaileOrNot = 0;
          }
        }
      }


      if (itemIsAvaileOrNot == 0) {

        sendResponse.to_user(
          res,
          201,
          null,
          "Some Item Are not availble in your location.",
          itemAvailaleInThisRestaurant
        );

      } else {
        if (itemAvailaleInThisRestaurant) {
          sendResponse.to_user(
            res,
            200,
            null,
            "Added to cart",
            itemAvailaleInThisRestaurant
          );
        } else {
          sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", itemAvailaleInThisRestaurant);
        }
      }

    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  timerChange: async (req, res) => {
    try {
      var latitude = req.body.latitude;
      var longitude = req.body.longitude;
      var config = {
        method: 'get',
        url: `https://timeapi.io/api/Time/current/coordinate?latitude=${latitude}&longitude=${longitude}`,
        // url: `https://maps.googleapis.com/maps/api/distancematrix/json?departure_time=now&mode=driving&origins=${originAddress}&destinations=${finalDestination}&units=metric&key=AIzaSyBKCEYxS3zsHKPjkRADNO6FZqAXU9twzKQ`,
        headers: {}
      };

      axios(config)
        .then(async function (response) {

          var currentTimeValue = response.data;
          // var dataDetails = {
          //   finalTimer: currentTimeValue.dateTime,
          // }

          // var dataSuccess = await db.timerModal(dataDetails);
          // await dataSuccess.save();

          if (currentTimeValue != "") {
            sendResponse.to_user(res, 200, null, "time get successfully", currentTimeValue);
          } else {
            sendResponse.to_user(res, 400, null, "No Such content", null);
          }

        }).catch(function (error) {
          console.error(error);
          return error.message;
        })


      // var timeStampvalue = req.body.newdateTimestamp
      // var currentTimeValue = new Date(timeStampvalue);

      // var dataDetails = {
      //   finalTimer: currentTimeValue,
      // }

      // var dataSuccess = await db.timerModal(dataDetails);
      // await dataSuccess.save();

      // if (dataSuccess != "") {
      //   sendResponse.to_user(res, 200, null, "time get successfully", dataSuccess);
      // } else {
      //   sendResponse.to_user(res, 400, null, "No Such content", null);
      // }

    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getTimervalue: async (req, res) => {
    try {

      var getTimerData = await db.timerModal.find({});
      if (getTimerData != "") {
        sendResponse.to_user(res, 200, null, "time get successfully", getTimerData);
      } else {
        sendResponse.to_user(res, 400, null, "No Such content", null);
      }

    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  advanceBookingFoodSubmit: async (req, res) => {
    try {
      const filter = { _id: req.body.userId };
      bulkMenuList = JSON.parse(req.body.bulkMenuList);
      console.log(bulkMenuList);

      const data = {
        bulkMenuList: bulkMenuList,
        typeOfRestaurant: req.body.typeOfRestaurant,
        userId: req.body.userId,
        description: req.body.description,
        deliveryDate: req.body.deliveryDate,
        address: req.body.address,
        consumerBudget: req.body.consumerBudget,
      };
      var bulkOrderSuccess = new db.bulkFood(data);
      await bulkOrderSuccess.save();
      if (!bulkOrderSuccess) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Journalist Not Found With Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "bulkOrder Saved",
          bulkOrderSuccess
        );
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong", null);
    }
  },
  assignedPriceBulkFoodList: async (req, res) => {
    try {
      var filter = {
        userId: req.query.userId
      };

      var bulFoodObj = await db.bulkFood.find(filter).populate({
        path: "userId",
        select: [
          "name",
          "email",
          "phone",

        ],
      }).populate({
        path: "priceBidding.restaurantId",
        select: [
          "name",
          "image",
          "address",

        ],
      });

      for (var i = 0; i < bulFoodObj.length; i++) {
        for (var j = 0; j < bulFoodObj[i].priceBidding.length; j++) {
          for (var k = 0; k < bulFoodObj[i].bulkMenuList.length; k++) {
            if (bulFoodObj[i].bulkMenuList[k]._id == bulFoodObj[i].priceBidding[j].bulkMenuId) {
              bulFoodObj[i].priceBidding[j]._doc["bulkMenuId"] = bulFoodObj[i].bulkMenuList[k]._doc;
            }
          }
        }
      }
      for (var i = 0; i < bulFoodObj.length; i++) {
        var tableListData = [];
        for (var j = 0; j < bulFoodObj[i].priceBidding.length; j++) {
          var priceList = [];
          priceList.push({
            "price": bulFoodObj[i].priceBidding[j]._doc.price,
            "bulkMenuId": bulFoodObj[i].priceBidding[j]._doc.bulkMenuId._id,
            "item_name": bulFoodObj[i].priceBidding[j]._doc.bulkMenuId.name,
            "quantity": bulFoodObj[i].priceBidding[j]._doc.bulkMenuId.quantity,
            "restaurantId": bulFoodObj[i].priceBidding[j].restaurantId._doc._id
          })
          var tableList = {
            restaurant_name: bulFoodObj[i].priceBidding[j].restaurantId,
            item_list_price: priceList,
            // totalPrice: bulFoodObj[i].priceBidding[j]._doc.price
          }
          if (tableListData.length > 0) {
            for (var k = 0; k < tableListData.length; k++) {
              if (tableListData[k].restaurant_name._doc._id == priceList[0].restaurantId) {
                var itemMenuIdFind = loadDashItemFilter.filter(tableListData[k].item_list_price, x => x.bulkMenuId != priceList[0].bulkMenuId);
                if (itemMenuIdFind.length > 0) {
                  tableListData[k].item_list_price.push(priceList[0]);

                }
              }
              else {
                var itemRestaurantIdFind = loadDashItemFilter.filter(tableListData, x => x.restaurant_name._doc._id == priceList[0].restaurantId);
                var itemMenuIdFind = loadDashItemFilter.filter(tableListData[k].item_list_price, x => x.bulkMenuId != priceList[0].bulkMenuId);

                if (itemRestaurantIdFind.length == 0 && itemMenuIdFind.length > 0) {
                  tableListData.push(tableList)

                }
              }
            }
          } else {
            tableListData.push(tableList)
          }

        }
        bulFoodObj[i]._doc["tableList"] = tableListData;

      }
      if (bulFoodObj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          bulFoodObj
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", bulFoodObj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  mobileOtpCheck: async (req, res) => {
    try {
      var supportTeam = 'Twamashrita Food';
      var name = 'Raj'
      var otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false, lowerCaseAlphabets: false });
      var trackUrl = 'https://twamashrita.com\/order\/tracking\/orderId=' + '235test'
      // var msg = `Dear Kishor, Your Order is placed . Thank you for placing order at ${supportTeam}. We would happy to serve you soon.Track your order Ready Thanks and Regards SDM Team`;
      // var msg = `Dear ${name}, Your Order is placed . Thank you for placing order at ${supportTeam}. We would happy to serve you soon.Track your order ${trackUrl} Thanks and Regards SDM Team`;
      var msg = `Dear Krishana, Your Order is placed . Thank you for placing order at Twamashrita Food.Track your order ${trackUrl} Thanks and Regards SDM Team`;
      var now = Date.now();
      var time = now + parseInt("10") * 60 * 1000; /24 hrs in ms/
      const options = {
        method: 'POST',
        url: 'https://msgn.mtalkz.com/api',//'http://msg.mtalkz.com/V2/http-api-post.php',
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',

        },
        data:
        {
          "apikey": "evIFhxEMHqtndhK0",
          "senderid": "SDMTWF",
          "number": '9437231714' + ',7325945643',//"+917325945643",
          "message": msg,
          "format": "json"
        }

      };

      axios
        .request(options)
        .then(function (response) {

          var otpWithTimestamp = {
            OTP: otp,
            timestamp: time
          }
          var combined = { ...otpWithTimestamp, ...response.data };
          sendResponse.to_user(
            res,
            200,
            null,
            combined,
            "OTP Sent to Your Mobile Number"
          );


        })
        .catch(function (error) {
          console.error(error);
        });

    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong", null);
    }
  },
  checkCoupon: async (req, res) => {
    try {
      // "couponName":this.coupForm.value.couponName,
      // "userId":this.userId,
      //  "emailId":this.emailId

      var orderAmount = req.query.amount;
      let filter = {
        code: req.query.couponName,
        // restaurantId: req.query.restaurantId,
        // status: 1,
        // expiryTime: { $gte: new Date() },
      };

      var couponCheck = await db.couponGroup.findOne(filter).populate({
        path: "couponGroupId",
        select: [
          "typeOfCoupon",
          "validation",
          "application",
          "discount",
          "isActive",
          "description"

        ],
      }).populate({
        path: "couponGroupId.validation",
        select: [
          "rule",
          "option",
          "operator"


        ],
      });
      var couponApplication =  await db.couponApplicationRule.findOne({ _id: couponCheck.couponGroupId.application });
      if (couponApplication) {
        var couponValideCheck = await db.couponValidation.findOne({ _id: couponCheck.couponGroupId.validation });
        // var operatorSymbol = couponValideCheck.operator.substring( couponValideCheck.operator, couponValideCheck.operator.length);

        var operators = {
          '<': function (a, b) { return a < b },
          '>': function (a, b) { return a > b },
          '<=': function (a, b) { return a <= b },
          '>=': function (a, b) { return a >= b },
          '=': function (a, b) { return a = b },
          // ...
        };

        var op = couponValideCheck.operator;

        if (operators[op](orderAmount, couponValideCheck.option)) {
          sendResponse.to_user(
            res,
            200,
            null,
            couponCheck.couponGroupId.discount + "% Coupon applied successfully",
            couponCheck
          );
        } else {
          sendResponse.to_user(
            res,
            404,
            "COUPON_ERROR",
            "Invalid coupon code",
            null
          );
        }

      }
      else {
        sendResponse.to_user(
          res,
          404,
          "COUPON_ERROR",
          "Invalid coupon code",
          null
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getServiceFeeInUser: async (req, res) => {
    try {
      var findServiceFee = await db.serviceFee.findOne({ serviceType: req.query.serviceType });
      if (findServiceFee) {
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfully",
          findServiceFee
        );
      } else {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Not Found from this Id",
          null
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
}


