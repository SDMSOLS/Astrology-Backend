const db = require("../../dbConnection/dao");
const sendResponse = require("../../helpers/responseHandler");
var https = require("https");
let mongoose = require("mongoose");
var _ = require("lodash");
var cron = require("node-cron");
var nodemailer = require("nodemailer");
const encryptDecrypt = require("../../helpers/cryptoPassword");
const generateToken = require("../../helpers/generateAuthToken");
var random = require("random-number-generator");
const stripe = require("../../common/stripePayment");
// const stripedsfdg = require("stripe")("sk_test_51J683lSJpxkdHkW3LEO964rTI9aLXU9hBinP3uvRK2I8EkuEtcAOfltTh1UWPjepLCcr3jXnAbXphOwlVA4IHfuk00dzxKg8eG");
const razorPay = require("../../common/razorPayment");

async function CalculateSunriseOrSunset(lat, long) {
  return new Promise((resolve) => {
    var url = 'https://api.sunrise-sunset.org/json?lat=' + lat + '&lng=' + long + '&formatted=0';
    https.get(url, function (res) {
      var body = "";
      res.on("data", function (chunk) {
        body += chunk;
      });
      res.on("end", function () {
        try {
          var jsonObj = JSON.parse(body);
          resolve(jsonObj);
          // cb(null, jsonObj);
        } catch (e) {
          resolve(e);
          // cb(e);
        }
      });
    })
  });
}
module.exports = {

  getMedicine: async (req, res) => {
    try {
      var obj = await db.medicine.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getFooterNav: async (req, res) => {
    try {
      var obj = await db.plantFooter.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getSocialLinks: async (req, res) => {
    try {
      var obj = await db.socialLinks.find();
      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "SocialLinks get successfully",
          obj
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getAyurvedicContent: async (req, res) => {
    try {
      var options = {
        populate: [
          {
            path: "categoryId",
            select: ["name"],
          },
        ],
        lean: true,
        page: 1,//parseInt(req.query.page) || 1,
        limit: 100,
        sort: { createdAt: -1 },
      };
      var condition = {
        deletedStatus: 0,
        $or: [
          {
            headLine: {
              $regex: ".*" + req.query.searchKey + ".*",
              $options: "si",
            },
          }
        ],
      };
      var obj = await db.plantContent.paginate(condition, options);
      var objHairCare = await db.plantContent.paginate({categoryId:mongoose.Types.ObjectId('62e3da71fee7eb3dbcc0d32b')}, options);
      var objDigesticCare = await db.plantContent.paginate({categoryId:mongoose.Types.ObjectId('62e3d9a3fee7eb3dbcc0d329')}, options);
      var objSkinCare = await db.plantContent.paginate({categoryId:mongoose.Types.ObjectId('62e3d991fee7eb3dbcc0d328')}, options);
      var objFeaturedHerbs = await db.plantContent.paginate({categoryId:mongoose.Types.ObjectId('62e3d973fee7eb3dbcc0d327')}, options);
      data = {
        objAllContent: obj.docs,
        objHairCare: objHairCare.docs,
        objDigesticCare: objDigesticCare.docs,
        objSkinCare:objSkinCare.docs,
        objFeaturedHerbs:objFeaturedHerbs.docs,
      };
      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "Content get successfully",
          data
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", data);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getContentDetailsById: async (req, res) => {
    try {
      let filter = { _id: req.query.contentId };
      let obj = await db.plantContent.findById(filter)
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "Content get successfully", obj);
      } else {
        sendResponse.to_user(res, 400, null, "No Such content", null);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getFilterByHeadLine: async (req, res) => {
    try {
      var condition = {
        $or: [
          {
            headLine: {
              $regex: ".*" + req.query.headLine + ".*",
              $options: "si",
            },
          },
        ],
      };
      var obj = await db.plantContent.find({
        "headLine":
          { $regex: new RegExp("^" + req.query.headLine.toLowerCase(), "i") }
      }).sort({ 'headLine': 'asc' });
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "Successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No data found", null);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  fnGetSunset: async (req, res) => {
    try {
      var colourCode;
      var togglebtn;
      var lat = req.query.lat;
      var long = req.query.long;
      const userSunRise = await CalculateSunriseOrSunset(lat, long);
      var currentHrs = new Date().getHours();
      console.log("CurrentHrs: " + currentHrs);

      var sunsetHrs = new Date(userSunRise.results.sunset).getHours();
      console.log("Sunset:" + sunsetHrs);
      //if Current Hrs is <= Sunset Hrs, then light theme else dark theme
      if (currentHrs <= sunsetHrs) {
        colourCode = 'lightMode';
        togglebtn = false;
        //sap.ui.getCore().applyTheme("sap_fiori_3");
      } else {
        colourCode = 'darkMode';
        togglebtn = true;
        /// sap.ui.getCore().applyTheme("sap_fiori_3_dark");
      };
      var obj = {
        daynightMode: colourCode,
        togglebtn: togglebtn
      };
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "Successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No data found", null);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getProductDetailsById: async (req, res) => {
    try {
      let filter = { _id: req.query.productId };
      let obj = await db.product.findById(filter)
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "Product get successfully", obj);
      } else {
        sendResponse.to_user(res, 400, null, "No Such product", null);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  addToCart: async (req, res) => {
    try {
      let cart = await db.cart.findOne({ userId });

      if (cart) {
        //cart exists for user
        let itemIndex = cart.products.findIndex(p => p.productId == productId);

        if (itemIndex > -1) {
          //product exists in the cart, update the quantity
          let productItem = cart.products[itemIndex];
          productItem.quantity = quantity;
          cart.products[itemIndex] = productItem;
        } else {
          //product does not exists in cart, add new item

          cart.products.push({ productId, quantity, name, sellingPrice,maxRetailPrice,specialOfferPrice });
        }
        cart = await db.cart.save();
        sendResponse.to_user(res, 200, null, "sucessfully", cart);
        // return res.status(201).send(cart);
      } else {
        //no cart for user, create new cart
        const newCart = await db.cart.create({
          userId,
          products: [{ productId, quantity, name, sellingPrice,maxRetailPrice,specialOfferPrice }]
        });
        sendResponse.to_user(res, 200, null, "successfully", newCart);
        // return res.status(201).send(newCart);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  ///Login api
  userLogin: async (req, res) => {
    try {
      var condition = {
        emailId: req.body.userEmail,
        password: encryptDecrypt.encrypt(req.body.password),
      };
      var userData = await db.user.findOne(condition);
      if (!userData) {
        sendResponse.to_user(
          res,
          400,
          null,
          "Email ID or Password Incorrect",
          null
        );
      } else {
        authToken = generateToken.authToken({
          _id: userData._id,
        });
        sendResponse.to_user(res, 200, null, "Login successfully!!", {
          userToken: authToken,
          userData: {
            firstName: userData.firstName,
            middleName: userData.middleName,
            lastName: userData.lastName,
            emailId: userData.emailId,
            userId: userData._id,
            phoneCode: userData.phoneCode,
            mobileNumber: userData.mobileNumber,
            createdAt: userData.createdAt,

            // userBillingAddress: userData.billingAddress,
            // userShippingAddress: userData.shippingAddress,

          },
        });
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  //  Forgot password API
  forgotPassword: async (req, res) => {
    try {
      var condition = {
        emailId: req.body.emailId,
        // status: 1,
      };
      var userData = await db.user.findOne(condition);
      if (!userData) {
        sendResponse.to_user(res, 400, null, "Email ID doesn't Exist", null);
      } else {
        var otpExpiryTime = await db.plantRules.findOne({
          typeCode: "OTP",
          status: 1,
        });
        var now = Date.now();
        var time =
          now + parseInt(otpExpiryTime.value) * 60 * 1000; /*24 hrs in ms*/
        var otpGen = random(999999, 111111); // random integer between 10 and 50
        userData.OTP = otpGen;
        userData.otpExpireTime = time;
        userData.verifyOtp = true;
        await userData.save();
        var mailDbData = await db.plantRules.findOne({
          typeCode: "gmail",
          status: 1,
        });

        var mailer = nodemailer.createTransport({
          service: mailDbData.typeCode,
          auth: {
            user: mailDbData.emailId,
            pass: encryptDecrypt.decrypt(mailDbData.password),
          },
        });
        var email = {
          // from: "info@5wh.com",
          from: "5WH Support<" + mailDbData.emailId + ">",
          to: req.body.emailId,
          subject: "Account Recover Password",
          text:
            "Hey Please use the code" +
            otpGen +
            "It is only valid for " +
            otpExpiryTime.value +
            " minutes.",
          html:
            "Dear " +
            userData.firstName +
            ",<br><br>" +
            "Please enter the below mentioned OTP to verify your email and do not share the same with anyone. " +
            "It is only valid for " +
            otpExpiryTime.value +
            " minutes.<br><br> " +
            "Your Recover code is: <b>" +
            otpGen +
            " </b><br>If you received this message by mistake, please report to, " +
            "info@sdmsols.com and follow with its deletion, so that we can ensure such a mistake does not occur in the future." +
            "<br><br>" +
            "Thanks and Regards,<br>Surendra Lenka",
        };
        mailer.sendMail(email, function (err) {
          if (err) {
            sendResponse.to_user(
              res,
              400,
              err,
              "Please use valid email address"
            );
            return;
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
  // GET OTP
  getOtpTime: async (req, res) => {
    try {
      var emailOfUser = await db.user.find({ emailId: req.query.id });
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
        emailId: req.body.emailId,
      };
      var userData = await db.user.findOne(condition);
      if (!userData) {
        sendResponse.to_user(res, 400, null, "Email ID doesn't Exist", null);
      } else if (userData.OTP != req.body.OTP) {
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
  //RESET PASSWORD
  resetPassword: async (req, res) => {
    try {
      if (req.body.newPassword == req.body.confirmPassword) {
        var success = await db.user.findOne({
          emailId: req.body.emailId,
          verifyOtp: true,
        });
        if (!success) {
          sendResponse.to_user(res, 400, null, "Email ID doesn't Exist", null);
        } else {
          await db.user.findOneAndUpdate(
            {
              emailId: req.body.emailId,
            },
            {
              $set: {
                password: encryptDecrypt.encrypt(req.body.newPassword),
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
  saveUserDetails: async (req, res) => {
    try {
      var condition = {
        $or: [
          {
            emailId: req.body.emailId.toLowerCase(),
          },
          {
            mobileNumber: req.body.mobileNumber,
          },
        ],
      };
      var success = await db.user.findOne(condition);
      if (success) {
        sendResponse.to_user(
          res,
          409,
          "DATA_ALREADY_EXIST",
          "Email id or mobile number already their.",
          null
        );
        return;
      } else {
        const data = {
          emailId: req.body.emailId.toLowerCase(),
          mobileNumber: req.body.mobileNumber,
          firstName: req.body.firstName,
          middleName: req.body.middleName,
          lastName: req.body.lastName,
          password: encryptDecrypt.encrypt(req.body.password),
          nameCode: req.body.nameCode,
          phoneCode: req.body.phoneCode,
        /*   shippingAddress: req.body.shippingAddress,
          billingAddress: req.body.billingAddress, */
        };
        var users = new db.user(data);
        await users.save();
        /*    savePassword = {
             password: encryptDecrypt.encrypt(req.body.password),
             emailId: req.body.emailId.toLowerCase(),
           };
           userOldPassword = new db.userOldPassword(savePassword);
           await userOldPassword.save(); */
        sendResponse.to_user(
          res,
          200,
          null,
          "Saved",
          users
        );
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  /////Payment Part started------------------------------------04/07/2022---------------------------------
  productPayment: async (req, res) => {
    try {
      var paymentMethod = req.body.methodOfPayment;
      var amount = req.body.amount;
      var currency = req.body.currency;
      var description = (req.body.description != null)
        ? req.body.description : "This is a testing to create a payment intent";
      var payment;
      switch (paymentMethod) {
        case "Stripe":
          var payment = await stripe.paymentIntent(amount, currency, description);
          break;

        default:
          break;
      }

      sendResponse.to_user(res, 200, null, "Payment Intent created successfully.", payment);
    } catch (error) {
      console.log(error);
      sendResponse.to_user(res, 400, error, "Something went wrong");
    }
  },
  razorPayPayment: async (req, res) => {
    try {

      var options = {
        amount: req.body.amount,
        currency: req.body.currency,
        receipt: req.body.receipt,
        notes: req.body.notes
      }
      var newOrder = await razorPay.createOrder(options);

      sendResponse.to_user(res, 200, null, "New Order created successfully.", newOrder);
    } catch (error) {
      console.log(error);
      sendResponse.to_user(res, 400, error, "Something went wrong");
    }
  },
  retrievePaymentIntent: async (req, res) => {
    try {
      var paymentIntentId = req.query.paymentIntentId;//"pi_3LGGtWSJpxkdHkW31cHNEqDe";
      var paymentIntents = await stripe.getPaymentIntent(paymentIntentId);
      var clientData = {
        ClientSecret: paymentIntents.client_secret,
        PaymentId: paymentIntents.id,
        
      }
      sendResponse.to_user(res, 200, null, "Payment details recieved successfully.", clientData);
    } catch (error) {
      console.log(error);
      sendResponse.to_user(res, 400, error, "Something went wrong");
    }
  },
  orderWithTransfer: async (req, res) => {
    try {
      var newTransfer = [];
      newTransfer.push(
        {
          account: "acc_JqmSm8YLTydIrI",
          amount: req.body.amount - 1000,
          currency: req.body.currency,
          notes: {
            branch: "SDM Software Solutions",
            name: "Kishor Swain[Axis]"
          },
          linked_account_notes: [
            "branch"
          ],
          on_hold: 0,
          //on_hold_until: 1671222870
        }
      )
      var options = {
        amount: req.body.amount,
        currency: req.body.currency,
        transfers: newTransfer,
        receipt: req.body.receipt,
        notes: req.body.notes
      }
      var newOrder = await razorPay.createOrderWithTransfer(options);

      sendResponse.to_user(res, 200, null, "Order created with transfer successfully.", newOrder);
    } catch (error) {
      console.log(error);
      sendResponse.to_user(res, 400, error, "Something went wrong");
    }
  },
  productPaymentConfirm: async (req, res) => {
    try {

      condition = {
        _id: req.body.productId,
      };
      let product = await db.product.findOne(condition);
      //user details find
      let userDetails = await db.user.findOne({_id: req.body.userId});

      var itemsList = [];
      itemsList.push({
        productId: mongoose.Types.ObjectId(product._id.toString()),
        qty: product.weight,
        sellingPrice: product.sellingPrice,
        maxRetailPrice: product.maxRetailPrice,
        specialOfferPrice: product.specialOfferPrice,
        // productCode: product.skuNumber,
        name: product.name,
      });
      let saveOrder = {
        userId: mongoose.Types.ObjectId(req.body.userId),
        totalQTY: product.weight,
        totalCost: req.body.amount,
        address: 'at-atala,post-balianta',//userDetails.billingAddress,
        // paymentId: mongoose.Types.ObjectId(productPayment._id.toString()),
        delivered: req.body.delivered,
        items: itemsList,
      };
      let orderDetail = new db.orderDetails(saveOrder);
      await orderDetail.save();
//--------------Order details part end------------------------//
      var paymentIntent = await stripe.getPaymentIntent(req.body.paymentIntentId);
      if(paymentIntent){            
        var receiptURL = paymentIntent.charges.data[0].receipt_url;
        var netPrice = paymentIntent.charges.data[0].balance_transaction.net / 100; //product net price, after deduction of stripe fee
        var paymentGetwayFee = paymentIntent.charges.data[0].balance_transaction.fee / 100; // stripe fee            
        var originalPrice = paymentIntent.charges.data[0].balance_transaction.amount / 100; // original price of product in usd                    
        var transactionId = req.body.paymentIntentId;
      }
      let save = {
        userId: req.body.userId,
        productId: req.body.productId,
        orderDetailsId: orderDetail._id.toString(),
        amount: req.body.amount,
        sellingPrice: req.body.sellingPrice,
        maxRetailPrice: req.body.maxRetailPrice,
        specialOfferPrice: req.body.specialOfferPrice,
        currency: req.body.currency?req.body.currency:'INR',
        paymentMode: req.body.paymentMode,
        transactionId: transactionId,
        headline: req.body.headLine,
        invoice: receiptURL,
        netEarning: netPrice,
        paymentGetwayFee: paymentGetwayFee,
        platFormFree: req.body.platformFee,
        amountPaid: originalPrice,
      };
      let productPayment = new db.payment(save);
      await productPayment.save();

      // ---------------end here-------------
      if (productPayment) {
       ///----------Start order Entry----------------//////////////////////////////////////////
       var paymentOrderStatusUpdate = await db.orderDetails.findByIdAndUpdate({_id:orderDetail._id}, {paymentSucess:1}, {
        new: true,
      });

       var ordereEntryRecord = await db.orderEntry.find({});
       var OrderLengthCount=ordereEntryRecord.length;
       if(OrderLengthCount<100){
        if(OrderLengthCount==0){
          var n = 1;
        }else{
          var n=Number(ordereEntryRecord[OrderLengthCount-1].orderNo.substring(3))+1;//split need to add 0A-000001;
         }
         for(var i=OrderLengthCount;i<1000;i++){
 
    
   if(OrderLengthCount==0){
    var oderNumber='000000';
    var albhabetChar='0A';
   }else{
    var albhabetChar=ordereEntryRecord[OrderLengthCount-1].orderNo.slice(0, 2);;
    var oderNumber=ordereEntryRecord[OrderLengthCount-1].orderNo.substring(3);//split need to add 0A-000001;
  }

    var orderGenerate;
       if(oderNumber<=999999){
        orderGenerate = albhabetChar+'-' + (oderNumber+n).slice(-6);
       let success = await db.orderEntry({orderNo:orderGenerate});
       await success.save();
      n++;     
       }else if(albhabetChar=='0Z'){
        var albhabetChar = 'A0';
        orderGenerate = albhabetChar+'-' + (oderNumber+n).slice(-6);
        let success = await db.orderEntry({orderNo:orderGenerate});
        await success.save();
       n++;
       }else{
        var alphaChar=ordereEntryRecord[OrderLengthCount-1].orderNo.substring(2,1);//split need to add 0A-000001;
        var albhabetChar = 0 + String.fromCharCode(alphaChar.charCodeAt(0) + 1);
        orderGenerate = albhabetChar+'-' + (oderNumber+n).slice(-6);
        let success = await db.orderEntry({orderNo:orderGenerate});
        await success.save();
       n++;
       }
      
         }
       }
         var orderTableData = await db.orderEntry.find({});
         const update = {
           orderNumber: orderTableData[0].orderNo,
         };
         var paymentOrderNoUpdate = await db.payment.findByIdAndUpdate({_id:productPayment._doc._id}, update, {
           new: true,
         });
         if(paymentOrderNoUpdate){
           var success = await db.orderEntry.deleteOne({
             orderNo:paymentOrderNoUpdate._doc.orderNumber
           });
         }
 
 ///---------End--------------------/////////////////////////////////////////////
        
        sendResponse.to_user(
          res,
          200,
          null,
          "product Purchased.",
          productPayment
        );
      } else {
        sendResponse.to_user(
          res,
          404,
          "payment_error",
          "payment not done successfully",
          null
        );
      }
    } catch (error) {
      sendResponse.to_user(res, 400, error, "Something went wrong");
    }
  },
  razorPayPaymentDataSave: async (req, res) => {
    try {

      condition = {
        _id: req.body.productId,
      };
      let product = await db.product.findOne(condition);
      //user details find
      let userDetails = await db.user.findOne({_id: req.body.userId});

      var itemsList = [];
      itemsList.push({
        productId: mongoose.Types.ObjectId(product._id.toString()),
        qty: product.weight,
        sellingPrice: product.sellingPrice,
        maxRetailPrice: product.maxRetailPrice,
        specialOfferPrice: product.specialOfferPrice,
        productCode: product.skuNumber,
        name: product.name,
      });
      let saveOrder = {
        userId: mongoose.Types.ObjectId(req.body.userId),
        totalQTY: product.weight,
        totalCost: req.body.amount,
        address: 'at-atala,post-balianta',//userDetails.billingAddress,
        // paymentId: mongoose.Types.ObjectId(productPayment._id.toString()),
        delivered: req.body.delivered,
        items: itemsList,
      };
      let orderDetail = new db.orderDetails(saveOrder);
      await orderDetail.save();


      var paymentIntent = await razorPay.getAllPayments(req.body.paymentIntentId);
      if(paymentIntent){            
        // var receiptURL = paymentIntent.charges.data[0].receipt_url;
        var netPrice = paymentIntent.items[0].amount / 100; //product net price, after deduction of stripe fee
        var paymentGetwayFee = paymentIntent.items[0].fee / 100; // stripe fee            
        var originalPrice = paymentIntent.items[0].amount / 100; // original price of product in usd                    
        var transactionId = paymentIntent.items[0].id;
      }
      let save = {
        userId: req.body.userId,
        productId: req.body.productId,
        orderDetailsId: orderDetail._id.toString(),
        amount: paymentIntent.items[0].amount,
        sellingPrice: originalPrice,
        maxRetailPrice: req.body.maxRetailPrice,
        specialOfferPrice: req.body.specialOfferPrice,
        currency: req.body.currency?req.body.currency:'INR',
        paymentMode: req.body.paymentMode,
        transactionId: transactionId,
        headline: req.body.headLine,
        invoice: req.body.receipt,
        netEarning: netPrice,
        paymentGetwayFee: paymentGetwayFee,
        platFormFree: req.body.platformFee,
        amountPaid: originalPrice,
      };
      let productPayment = new db.payment(save);
      await productPayment.save();

      // ---------------end here-------------
      if (productPayment) {
        var paymentOrderStatusUpdate = await db.orderDetails.findByIdAndUpdate({_id:orderDetail._id}, {paymentSucess:1}, {
          new: true,
        });
///----------Start order Entry----------------//////////////////////////////////////////
var ordereEntryRecord = await db.orderEntry.find({});
var OrderLengthCount=ordereEntryRecord.length;
if(OrderLengthCount<100){
 if(OrderLengthCount==0){
   var n = 1;
 }else{
   var n=Number(ordereEntryRecord[OrderLengthCount-1].orderNo.substring(3))+1;//split need to add 0A-000001;
  }
  for(var i=OrderLengthCount;i<1000;i++){


if(OrderLengthCount==0){
var oderNumber='000000';
var albhabetChar='0A';
}else{
var albhabetChar=ordereEntryRecord[OrderLengthCount-1].orderNo.slice(0, 2);;
var oderNumber=ordereEntryRecord[OrderLengthCount-1].orderNo.substring(3);//split need to add 0A-000001;
}

var orderGenerate;
if(oderNumber<=999999){
  orderGenerate = albhabetChar+'-' + (oderNumber+n).slice(-6);
  let success = await db.orderEntry({orderNo:orderGenerate});
  await success.save(); 
}else if(albhabetChar=='0Z'){
 var albhabetChar = 'A0';
}else{
 var alphaChar=ordereEntryRecord[OrderLengthCount-1].orderNo.substring(2,1);//split need to add 0A-000001;
 var albhabetChar = 0 + String.fromCharCode(alphaChar.charCodeAt(0) + 1);
}
orderGenerate = albhabetChar+'-' + (oderNumber+n).slice(-6);
let success = await db.orderEntry({orderNo:orderGenerate});
await success.save();
n++;
  }
}
  var orderTableData = await db.orderEntry.find({});
  const update = {
    orderNumber: orderTableData[0].orderNo,
  };
  var paymentOrderNoUpdate = await db.payment.findByIdAndUpdate({_id:productPayment._doc._id}, update, {
    new: true,
  });
  if(paymentOrderNoUpdate){
    var success = await db.orderEntry.deleteOne({
      orderNo:paymentOrderNoUpdate._doc.orderNumber
    });
  }

///---------End--------------------/////////////////////////////////////////////


       
        sendResponse.to_user(
          res,
          200,
          null,
          "product Purchased.",
          productPayment
        );
      } else {
        sendResponse.to_user(
          res,
          404,
          "payment_error",
          "payment not done successfully",
          null
        );
      }
    } catch (error) {
      sendResponse.to_user(res, 400, error, "Something went wrong");
    }
  },
  getOrder: async (req, res) => {
    try {
      var searchYear= req.body.year;
      let arrAgg = [];
      let sort = {
        $sort: { createdAt: -1 },
      };
      arrAgg.push(sort);
      let user = {
        $lookup: {
          from: "user",
          localField: "userId",
          foreignField: "_id",
          as: "user",
        },
      };
      arrAgg.push(user);
      let unwindUser = {
        $unwind: {
          path: "$user",
          preserveNullAndEmptyArrays: true,
        },
      };
      arrAgg.push(unwindUser);
      let product = {
        $lookup: {
          from: "product",
          localField: "productId",
          foreignField: "_id",
          as: "product",
        },
      };
      arrAgg.push(product);

      let unwindProduct = {
        $unwind: {
          path: "$product",
          preserveNullAndEmptyArrays: true,
        },
      };
      arrAgg.push(unwindProduct);
      let project = {
        $project: {
          updatedAt: 1,
          amount: 1,
          amountPaid: 1,
          sellingPrice:1,
          maxRetailPrice:1,
          specialOfferPrice:1,
          orderNumber:1,
          productName: "$product.name",
          productDescription: "$product.description",
          productImage:"$product.productImage",
          productPrice:"$product.sellingPrice",
          maxRetailPrice:"$product.maxRetailPrice",
          specialOfferPrice:"$product.specialOfferPrice",
          productId: "$product._id",
          userName: {$concat:["$user.firstName", " ", "$user.middleName", " ", "$user.lastName"]},
          createdAt: { $year: '$createdAt' }
        },
      };
      arrAgg.push(project);
      if (searchYear == 'Past 3 Years') {
        /* console.log("working + + + + +");
        var match = {};
        match["$or"] = [];
        let regex = ".*" + req.body.searchKey + ".*";
        match["$or"].push(
          { productName: { $regex: regex, $options: "si" } },
          { userFirstName: { $regex: regex, $options: "si" } },
          { productDescription: { $regex: regex, $options: "si" } },
        );
        arrAgg.push({ $match: match }); */

        const d = new Date();
      var currentYear=d.getFullYear();

        let match = {};
        match["$or"] = [];
        let regex = ".*" + req.body.searchKey + ".*";

        match["$or"].push(
          {
            "createdAt": { $in: [currentYear,currentYear-1,currentYear-2] }
          }
        );
        arrAgg.push({ $match: match });
      } else {
        let match = {};
        match["$or"] = [];
        // let regex = ".*" + req.body.searchKey + ".*";

        match["$or"].push(
          {
            "createdAt": { $in: [Number(searchYear)] }
          }
        );
        arrAgg.push({ $match: match });
      }
      arrAgg.push({ $skip: parseInt(0) * 10 }, { $limit: 10 });

      let results = await db.payment.aggregate(arrAgg);
      if (results) {
        sendResponse.to_user(
          res,
          200,
          null,
          "get successfulyy.",
          results
        );
      } else {
        sendResponse.to_user(res, 200, "NO CONTENT", "NO DATA AVAILABLE", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
/*   getOrder: async (req, res) => {
    try {
      var pages = 1;//req.body.page;
      var rowsPerPage = 100;//Number(req.body.limit);
      var year= req.body.year;
      searchKeyword = req.body.searchKey; //any random search word input by journalist

      // const obj = await db.payment.aggregate([ {$project: {updatedAt:1,amount: 1,"createdAt":
      // {$year: '$createdAt'}}}, 
      
      // {$match: {
      //             "createdAt": { $in: [2020, 2021] },
      //           },
                
      //        } ]);
////////////////////////////-----------------------------------------------------------
      const filterResult = await commonFilterSearch.customFilterMethod(
        searchKeyword,year,pages, rowsPerPage
        )
      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "Content get successfully",
          obj
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  }, */
  favouriteProduct: async (req, res) => {
    try {
      const filter = {
        productId: req.body.productId,
        userId: req.body.userId,
      };
      var obj = await db.favouriteProduct.findOne(filter);
      if (!obj) {
        req.body.status = 1;
        var favourite = new db.favouriteProduct(req.body);
        await favourite.save();
        // if (favourite) {
        //   var success = await db.product.findByIdAndUpdate(
        //     { _id: req.body.productId },
        //     { favouriteStatus: 1 },
        //     {
        //       new: true,
        //     }
        //   );
        // }
        sendResponse.to_user(res, 200, null, "Added", favourite);
      } else {
        const filter = {
          productId: req.body.productId,
          userId: req.body.userId,
        };
        var success = await db.favouriteProduct.deleteOne(filter);
        // if (success) {
        //   var removedFavStatus = await db.product.findByIdAndUpdate(
        //     { _id: req.body.productId },
        //     { favouriteStatus: 0 },
        //     {
        //       new: true,
        //     }
        //   );
        // }
        sendResponse.to_user(res, 200, null, "Removed", success);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getfavouriteProduct: async (req, res) => {
    try {
      var options = {
        populate: [
          {
            path: "userId",
            select: ["yourName"],
          },
          {
            path: "productId",
            select: ["name", "maxRetailPrice","sellingPrice","specialOfferPrice", "description"],
          },
        ],
        lean: true,
        page: 1, //parseInt(req.query.page) || 1,
        limit: 100,
        sort: { createdAt: -1 },
      };
      var condition = {
        status: 1,
        // productDeletedStatus: 0,
        // $or: [
        //   {
        //     description: {
        //       $regex: "." + req.query.searchKey + ".",
        //       $options: "si",
        //     },
        //   }
        // ],
      };
      var obj = await db.favouriteProduct.paginate(condition, options);
      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "Content get successfully",
          obj.docs
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          "NO_CONTENT",
          "No Data Avilable",
          obj.docs
        );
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
      });
      let obj = {
        productId: req.body.productId,
        userReview:userReviewArray,
      };
      let update = {
        productId: req.body.productId,
        userReview:userReviewArray,

      };
      filter = { productId: req.body.productId, userId: req.body.userId };
      var check = await db.orderReview.findOne(filter);
      if (check) {
        var success = await db.orderReview.findOneAndUpdate(filter, update, {
          new: true,
        });
        var successs = await db.product.updateOne(
          {
            "review.userId": req.body.userId,
            _id: req.body.productId,
          },
          {
            $set: {
              "review.$.userReviewComment": req.body.userReviewComment,
              "review.$.updatedAt": success.updatedAt,
              "review.$.productId": req.body.productId,
              "review.$.uploadImages": uploadImages,
              "review.$.overallrating": req.body.overallrating,
              "review.$.userId": req.body.userId,
            },
          }
        );
        sendResponse.to_user(
          res,
          200,
          null,
          "Product review updated successfully",
          success
        );

//star rating updated code start---
let averageCount = await db.orderReview.find({
  productId: req.body.productId,
});
var rating = 0;
var n = 0;
for (var i = 0; i < averageCount.length; i++) {
  rating = rating + parseFloat(averageCount[i].averageRating);
  n++;
}
ratingCount = ((rating / n).toFixed(1));
let count = await db.product.findOne({ _id: req.body.productId });
let countVlaue = count.reviewCount;
var countIncrement = await db.product.findOneAndUpdate(
  { _id: req.body.productId },
  {
    reviewCount: countVlaue + 1,
    totalAveargeReview: ratingCount,
  },
  {
    timestamps:false
  }
);
      } else {
        let orderReview = new db.orderReview(obj);
        let result = await orderReview.save();
        if (!result) {
          sendResponse.to_user(res, 400, null, "Review was not posted", null);
        } else {
          let averageCount = await db.orderReview.find({
            productId: req.body.productId,
          });
          var rating = 0;
          var n = 0;
          for (var i = 0; i < averageCount[0].userReview.length; i++) {
            rating = rating + parseFloat(averageCount[0].userReview[i].overallrating);
            n++;
          }
          ratingCount = ((rating / n).toFixed(1));
          let count = await db.product.findOne({ _id: req.body.productId });
          let countVlaue = count.reviewCount;
          var countIncrement = await db.product.findOneAndUpdate(
            { _id: req.body.productId },
            {
              reviewCount: countVlaue + 1,
              totalAveargeReview: ratingCount,
              latestUserRatingPoint:rating,

            },
            {
              timestamps:false,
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
  checkCoupon: async (req, res) => {
    try {
      let filter = {
        couponName: req.query.couponName,
        status: 1,
        expiryTime: { $gte: new Date() },
      };
      let emailFilter = {
        couponName: req.query.couponName,
        status:1,
        emailId: req.query.emailId,
        expiryTime: { $gte: new Date() },
      };
      var emailCheck = await db.coupon.findOne(filter);
      if(emailCheck){

        if (emailCheck.emailId == null || emailCheck.emailId == 'null') {
          var success = await db.coupon.findOne(filter);
        } else {
          var success = await db.coupon.findOne(emailFilter);
        }
        if (success) {
          sendResponse.to_user(
            res,
            200,
            null,
            success.discountPercentage + "% Coupon applied successfully",
            success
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
  getProduct: async (req, res) => {
    try {
      const option = { userId: req.query.userId };
      var favourite = await db.favouriteProduct.find(option);
      var options = {
        populate: [
          {
            path: "categoryId",
            select: ["name"],
          },
        ],
        lean: true,
        page: 1, //parseInt(req.query.page) || 1,
        limit: 100,
        sort: { createdAt: -1 },
      };
      var condition = {
        productDeletedStatus: 0,
        $or: [
          {
            description: {
              $regex: "." + req.query.searchKey + ".",
              $options: "si",
            },
          },
        ],
      };
      var obj = await db.product.paginate(condition, options);
      if (obj.docs != "") {
        for await (const prod of obj.docs) {
          for (fav of favourite) {
            if (fav["productId"].toString() == prod["_id"].toString()) {
              prod["favouriteStatus"] = 1;
            }
          }
        }
        sendResponse.to_user(res, 200, null, "get successfully", obj.docs);
      } else {
        sendResponse.to_user(
          res,
          200,
          "NO_CONTENT",
          "No product Available",
          obj
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  contact_us: async (req, res) => {
    try {
      var data = {
        name: req.body.name,
        emailId: req.body.emailId,
        subject: req.body.subject,
        description: req.body.description,
      };
      var contactUs = new db.contact_us(data);
      await contactUs.save();
      sendResponse.to_user(
        res,
        200,
        null,
        "Your query submitted successfully",
        contactUs
      );
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },

},

  cron.schedule("01 00 * * * ", () => {
    async function deleteAllContent() {
      // var deleteData = await db.mediaBazarRules.findOne({
      //   typeCode: "ADOS",
      //   status: 1,
      // });//////it should be dynamic
      let deleteDate = new Date();
      deleteDate.setDate(deleteDate.getDate() - 30/* deleteData._doc.value */);

      var filterToDelete = {
        $and: [
          {
            deletedStatus: 1
          },
          {
            updatedAt: { $lte: deleteDate }
          }
        ]
      }
      var contentId;
      var findAllDeleteOldContent = await db.plantContent.find(filterToDelete);
      for (var k = 0; k < findAllDeleteOldContent.length; k++) {
        contentId = findAllDeleteOldContent[k]._id;
        var success = await db.plantContent.findByIdAndRemove(
          contentId
        );
      }
    }
    deleteAllContent();
  })
