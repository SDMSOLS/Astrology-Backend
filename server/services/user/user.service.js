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
var generator = require("generate-password");
var random = require("random-number-generator");
const googleMapController = require('../../controllers/googleMapController');
var loadDashItemFilter = require('lodash');
var Double = require("mongodb").Double;
const COUNTRIES = require("../../helpers/country");
const STATES = require("../../helpers/state");
const CITY = require("../../helpers/city");
const DIST = require("../../helpers/district");
const country = require("../../helpers/country");


module.exports = {
  contact_us: async (req, res) => {
    try {

      var data = {
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        emailId: req.body.emailId,
        mobileNumber: req.body.mobileNumber,
        description: req.body.description,
      };
      var contactUs = new db.contact_us(data);
      await contactUs.save();
      // if (contactUs) {


      //   var mailer = nodemailer.createTransport({
      //     service: "gmail",//mailDbData.typeCode,
      //     auth: {
      //       user: 'rajarajaindia48@gmail.com',//"info@twamashrita.com",
      //       pass: 'Raj@123$',//"rfvckszktcemicqo"

      //     },
      //   });
      //   var email = {
      //     // from: "info@5wh.com",
      //     from: "Twamashrita Support<" + req.body.emailId/* mailDbData.emailId */ + ">",
      //     to: 'perspectivebytes@gmail.com',
      //     subject: "Contact Form",
      //     text: "Contact Form",
      //     html:
      //     "From : " + req.body.emailId + ",<br><br>"+
      //     "Customer Name : " + req.body.firstName + ",<br>"+
      //     "Customer Message : " + req.body.description + ",<br>"+
      //     "<br>Thanks and Regards,<br>Glory Of The Universe.",
      //   };
      //   mailer.sendMail(email, function (err) {
      //     if (err) {
      //       sendResponse.to_user(
      //         res,
      //         400,
      //         err,
      //         "incorrect email."
      //       );
      //       // return;
      //     } else {
      //       console.log(res);

      //       sendResponse.to_user(
      //         res,
      //         200,
      //         null,
      //         combined,
      //         "OTP Sent to Your Email Id"
      //       );
      //     }
      //   });
      // }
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
        var otp = otpGenerator.generate((req.body.isMobileAPI == 'true') ? 4 : 6, { upperCaseAlphabets: false, specialChars: false, lowerCaseAlphabets: false });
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
                  "Thanks and Regards,<br>Glory Of The Universe.",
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
          "registrationPaymentStatus",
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

          if (obj[i].address.length > 0) {


            for (var j = 0; j < obj[i].address.length; j++) {
              var addressName = await db.address.findById({
                _id: obj[i].address[j].toString(),
                status: true
              });
              if (addressName) {
                var addressId = addressName._id;
                var deliveryAddress = addressName.deliveryAddress;
                var label = addressName.label;
                var selected = addressName.selected;
                var status = addressName.status;
                var details = addressName.details;
                // obj[i].address[j] = [addressId, deliveryAddress, label, location, selected, status, details];
                var address = {
                  "id": addressId,
                  "deliveryAddress": deliveryAddress,
                  "label": label,
                  "isSelected": selected,
                  "status": status,
                  "details": details
                }
                obj[i].address[j] = address
              }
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
            registrationPaymentStatus: userData.docs[0].registrationPaymentStatus,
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
              "Thanks and Regards,<br><br>Support Team<br>Glory Of The Universe",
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

  phonepePaymentDataSave: async (req, res) => {
    try {
      var isMobileAPI = req.body.isMobileAPI;
      var itemsList = [];
      var cartDataList = JSON.parse(req.body.cartDataList);
      var intentData = JSON.parse(req.body.intentData);
      var addressData = JSON.parse(req.body.addressData);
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

            let itemId = foodItem.id;
            let itemTitle = foodItem.title;
            let itemDescription = foodItem.description;
            let itemImage = foodItem.image;
            let itemPrice = foodItem.price ? foodItem.price : 0;
            let itemQuantity = cartDataList[0].quantity;

            let saveOrderItem = {
              item: itemId,
              title: itemTitle,
              description: itemDescription,
              image: itemImage,
              price: itemPrice,
              quantity: itemQuantity,
            }
            var orderItem = new db.orderItem(saveOrderItem);
            await orderItem.save();
            itemsList.push(orderItem._id);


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
              quantity: cartDataList[i].qty,

            };
            var orderItem = new db.orderItem(saveOrderItem);
            await orderItem.save();

          }
        }



        let saveOrder = {
          orderId: intentData.orderId,
          deliveryAddress: addressData.addressId,
          orderItem: itemsList,
          user: mongoose.Types.ObjectId(req.body.userId),
          paymentMethod: intentData.paymentMode,
          paidAmount: intentData.paidAmount,
          orderAmount: intentData.amount,
          GST: intentData.GST,
          // status: statuses,//1,
          paymentStatus: 0,
          isPickupByRider: isPickupByRider,
          deliveryCharges: intentData.deliveryCharges ? intentData.deliveryCharges : 0,
          arrivalTime: new Date(),
          estimatedTime: new Date(),
        };
        let orderDetail = new db.order(saveOrder);
        await orderDetail.save();

         var userDetailsForEmail = await db.order.findOne({ _id: orderDetail._id }).populate({
            path: "user",
            select: [
              "name",
              "email",
              "phone"
            ],
          });

        //--------------Order details part end------------------------//
        if (orderDetail) {

          var otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false, lowerCaseAlphabets: false });
          var supportTeam = 'Glory Of The Universe';
          var trackUrl = 'https://twamashrita.com';//https://twamashrita.com/order/tracking?orderId=' + orderDetail._id;
          var msg = `Dear ${userDetailsForEmail.user.name}, Your Order is placed . Thank you for placing order at ${supportTeam}. We would happy to serve you soon.Track your order ${trackUrl} Thanks and Regards SDM Team`;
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
              "number": userDetailsForEmail.user.phone + ',8637272271,7325945643',//"userDetailsForEmail.user.phone",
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
                  to: userDetailsForEmail.user.email,
                  bcc: ccemailId,
                  subject: "Order Placed",
                  text:
                    "Thank you for ordering",
                  html:
                    "Dear " +
                    userDetailsForEmail.user.name +
                    ",<br><br>" +
                    "Your Order is placed<br><br>" +
                    "Thank you for placing order at Glory Of The Universe. We would happy to serve you soon.<br><br> " +
                    "<br><br>" +
                    "Thanks and Regards,<br><br>Support Team<br>Glory Of The Universe",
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
            var findItemDetails = await db.item.findOne({ _id: orderItem.item.toString() });
            orderItem["totalAveargeReview"] = findItemDetails._doc.totalAveargeReview;
            savingPriceList.push(Number(orderItem.price)/*  - Number(orderItem.dicountedPrice) */)
          }
        }
        var sumNumberOfSavingPrice = savingPriceList.reduce((acc, cur) => acc + cur, 0);

        file["itemTotalSavingPrice"] = sumNumberOfSavingPrice.toFixed(2);



      }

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

  mobileOtpCheck: async (req, res) => {
    try {
      var supportTeam = 'Glory Of The Universe';
      var name = 'Raj'
      var otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false, lowerCaseAlphabets: false });
      var trackUrl = 'https://twamashrita.com\/order\/tracking\/orderId=' + '235test'
      // var msg = `Dear Kishor, Your Order is placed . Thank you for placing order at ${supportTeam}. We would happy to serve you soon.Track your order Ready Thanks and Regards SDM Team`;
      // var msg = `Dear ${name}, Your Order is placed . Thank you for placing order at ${supportTeam}. We would happy to serve you soon.Track your order ${trackUrl} Thanks and Regards SDM Team`;
      var msg = `Dear Krishana, Your Order is placed . Thank you for placing order at Glory Of The Universe.Track your order ${trackUrl} Thanks and Regards SDM Team`;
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
      var couponApplication = await db.couponApplicationRule.findOne({ _id: couponCheck.couponGroupId.application });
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
  createUserAccount: async (req, res) => {
    try {
      var userFind = await db.user.findOne({ email: req.body.email })

      if (userFind) {
        sendResponse.to_user(
          res,
          201,
          null,
          "Already Existed.",
          userFind
        );

      } else {
        var otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false, lowerCaseAlphabets: false });
        var msg = `Dear ${req.body.name}, Your One Time OTP is ${otp} which is only valid for 10-minutes. Don't disclose the OTP with anybody for security reasons. Thanks and Regards SDM Team`;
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
            "number": req.body.phone ? req.body.phone : req.body.mobileNumber,//"+917325945643",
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
                  "Thanks and Regards,<br>Glory Of The Universe.",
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
  addUser: async (req, res) => {
    try {
      var userFind = await db.user.findOne({ email: req.body.email })

      if (userFind) {
        sendResponse.to_user(
          res,
          201,
          null,
          "Already Existed.",
          userFind
        );

      } else {

        var profilePicture = [];
        var imageArray = req.files;
        var image;
        var i = 0;
        var j = 0;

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

        var userRoleData = {
          role: req.body.role ? req.body.role : 1,
          roleName: req.body.roleName ? req.body.roleName : 'Customer',
          roleNote: req.body.roleNote ? req.body.roleNote : 'Testing',
          previledge: req.body.previledge ? req.body.previledge : 1,
          description: req.body.description ? req.body.description : 'test decsription',
        }
        var userRoleData = await db.userRole(userRoleData);
        await userRoleData.save();


        var userRoleID = userRoleData._id;




        var data = {
          name: req.body.name,
          email: req.body.email,
          password: req.body.password,
          phone: req.body.phone,
          country: JSON.parse(req.body.country),
          state: JSON.parse(req.body.state),
          city: JSON.parse(req.body.city),
          presentAddress: req.body.presentAddress,
          image: profilePicture[0].Image,
          role: userRoleID//userUserRoleData._id
        };
        var user = new db.user(data);
        await user.save();


        if (user) {
          sendResponse.to_user(
            res,
            200,
            null,
            "Submitted",
            user
          );
        } else {
          sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", user);
        }
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getSubCategoryForHomePage: async (req, res) => {
    try {
      var itemListId = [];
      var itemFind = await db.item.find({ isActive: true, })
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
          "description",
          "image",
          "index",
          "isActive",
          "price",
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
  getproductRelatedDetailsUser: async (req, res) => {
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
            "description",
            "image",
            "index",
            "isActive",
            "price",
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
  createUserAddress: async (req, res) => {
    try {


      if (req.body.plotNumber != '' && req.body.plotNumber != null && req.body.plotNumber != undefined) {
        var deliveryAddress = req.body.plotNumber + ' ' + req.body.deliveryAddress;
      } else {
        var deliveryAddress = req.body.deliveryAddress;
      }
      var addressData = {
        deliveryAddress: deliveryAddress,
        label: req.body.label,
        details: req.body.plotNumber,
        selected: true
      }
      var address = new db.address(addressData);
      await address.save();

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
  getBlogs: async (req, res) => {
    try {

      var obj = await db.blogs.find({});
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
  getVisionMission: async (req, res) => {
    try {
      var objVision = await db.visionMission.findOne({ type: 'Vision' });
      var objMission = await db.visionMission.findOne({ type: 'Mission' });

      var visionMissionDetails = {
        'vision': objVision,
        "mission": objMission

      }

      if (visionMissionDetails != "") {
        sendResponse.to_user(res, 200, null, "get successfully", visionMissionDetails);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getJournalistProfile: async (req, res) => {
    try {
      var obj = await db.journalist
        .findOne({
          _id: req.query.journalistId,
        })
        .populate("designationId", "designationName")
        .populate("areaOfInterest", "categoryName");
      console.log(obj);
      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "journalist profile get successfully",
          obj
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  findAllRasi: async (req, res) => {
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
      var currencyName = countries[index].currencyName;
      if (filteredStates.length > 0) {
        for (var i = 0; i < filteredStates.length; i++) {
          finalArray.push({
            id: filteredStates[i].id,
            text: filteredStates[i].name,
            sortName: filteredStates[i].state_code,
            lat: filteredStates[i].latitude,
            lng: filteredStates[i].longitude,
            currencyName: currencyName,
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
            currencyName: currencyName,
          });
        }

      }
      sendResponse.to_user(res, 200, null, "State list found", finalArray);
    } catch (e) {
      console.log("err====", e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  dist: async (req, res) => {
    try {
      var stateId = req.query.stateId;
      finalArray = [];
      var filteredDist = DIST.filter((dist) => {
        return dist.state_id === stateId;
      });
      if (filteredDist.length > 0) {
        for (var i = 0; i < filteredDist.length; i++) {
          finalArray.push({
            id: filteredDist[i].id,
            text: filteredDist[i].name,
            lat: filteredDist[i].latitude,
            lng: filteredDist[i].longitude,
          });
        }
      } else {
        var filteredDist = STATES.filter((state) => {
          return state.id === stateId;
        });
        for (var i = 0; i < filteredDist.length; i++) {
          finalArray.push({
            id: filteredDist[i].id,
            text: filteredDist[i].name,
            lat: filteredDist[i].latitude,
            lng: filteredDist[i].longitude,
          });
        }

      }
      sendResponse.to_user(res, 200, null, "Dist list found", finalArray);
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

  getMyProfile: async (req, res) => {
    try {
      var userData = await db.user.findById({ _id: req.query.userId }).populate({
        path: "role",
        select: [
          "role",
          "roleName",
          "isActive",
        ],
      })
      if (userData != "") {
        sendResponse.to_user(res, 200, null, "Successfully", userData._doc);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addAppointment: async (req, res) => {
    try {
      var appointFind = await db.appointment.findOne({ email: req.body.email })

      if (appointFind) {
        sendResponse.to_user(
          res,
          201,
          null,
          "Already Existed.",
          appointFind
        );
      } else {
        var data = {
          name: req.body.name,
          email: req.body.email,
          phone: req.body.phone,
          dob: req.body.dob,
          placeOfBirth: req.body.placeOfBirth,
          country: JSON.parse(req.body.country),
          state: JSON.parse(req.body.state),
          city: JSON.parse(req.body.city),
          describeYourPurpose: req.body.describeYourPurpose,
          language: req.body.language,
          presentAddress: req.body.presentAddress,
          status: 0,
        };
        var appointment = new db.appointment(data);
        await appointment.save();


        if (appointment) {
          sendResponse.to_user(
            res,
            200,
            null,
            "Submitted",
            appointment
          );
        } else {
          sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", appointment);
        }
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },

  getUserGallery: async (req, res) => {
    try {

      var obj = await db.gallery.find({ galleryType: req.query.galleryType });
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getUserProductSubCategory: async (req, res) => {
    try {

      var categoryIdFind = await db.category.findOne({ title: req.query.categoryId, });
      var categoryId = categoryIdFind._doc._id;

      var subCategoryData = await db.itemCategories
        .find({
          categoryId: categoryId,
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
  getBlogListByService: async (req, res) => {
    try {

      var obj = await db.blogs.find({ serviceType: req.query.serviceType });
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
    getSpiritualityList: async (req, res) => {
    try {

      var obj = await db.spirituality.find({ spiritualityType: req.query.spiritualityType });
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
   getNumerologyResult: async (req, res) => {
      try {
        var objMonth = await db.summaryChartOfMonths.findOne({numberValue:req.query.psychicNumber});
        var objNumbers = await db.summaryChartOfNumbers.findOne({numberValue:req.query.psychicNumber});

        objNumbers.personality = objNumbers.personality+','+ objMonth.personality ;
        objNumbers.healthProblem = objNumbers.healthProblem+','+ objMonth.healthProblem ;

        if (objNumbers != "") {
          sendResponse.to_user(res, 200, null, "get successfully", objNumbers);
        } else {
          sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
        }
      } catch (e) {
        sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
      }
    },
}


