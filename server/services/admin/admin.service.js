const db = require("../../dbConnection/dao");
const sendResponse = require("../../helpers/responseHandler");
var nodemailer = require("nodemailer");
const encryptDecrypt = require("../../helpers/cryptoPassword");
const generateToken = require("../../helpers/generateAuthToken");
var random = require("random-number-generator");
let mongoose = require("mongoose");
const COUNTRIES = require("../../helpers/country");
const STATES = require("../../helpers/state");
const CITY = require("../../helpers/city");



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
  saveNavBar: async (req, res) => {
    try {
      var name = req.body.newAddedchildNav;
      var newAddedchildNav = req.body.parentNavName;
      var condition = {
        name: newAddedchildNav
      }
      var children = await db.medicine.findOne(condition);
      if (req.body.type == 'child') {
        if (children) {
          var findIndex = children.children.findIndex((existingnewAddedchildNav) => newAddedchildNav == existingnewAddedchildNav)

          if (findIndex == -1) {
            var arrChildren = children.children;
            arrChildren.push({
              positionId: 2,
              name: name
              // url:
            });
            // arrChildren.push(name);  
            var updatechildren = await db.medicine.findOneAndUpdate(
              { name: newAddedchildNav },
              {
                children: arrChildren
              },
              {
                new: true,
              }
            );
            if (updatechildren) {
              sendResponse.to_user(res, 200, null, "Update Succeded", updatechildren);
            }
          }
          else {
            sendResponse.to_user(res, 202, null, "Interval already exists", null);
          }
        } else {
          var newchildren = {
            name: name,
            urlLink: req.body.urlLink
          }
          var children = new db.medicine(newchildren);
          await children.save();

          sendResponse.to_user(res, 200, null, "Saved");
        }
      } else {
        if (children) {
          for (var j = 0; j < children.children.length; j++) {
            if (children.children[j].name == name) {
              var arrSubChildren = children.children[j].subChild;
              // arrSubChildren.push(req.body.newSubchildNav); 
              arrSubChildren.push({
                positionId: 3,
                name: req.body.newSubchildNav
                // url: req.body.address,
              });
              var updateSubchildren = await db.medicine.updateOne(
                {
                  name: req.body.parentNavName,
                  children: { $elemMatch: { name: name } }
                },
                {
                  $set: {
                    "children.$.subChild": arrSubChildren,
                  },
                }
                // {
                //   subChild: arrSubChildren
                //     },
                // {
                //   new: true,
                // }
              );
              if (updateSubchildren) {
                sendResponse.to_user(res, 200, null, "Update Succeded", updateSubchildren);
              }
            }
          }
        }
      }




    } catch (error) {
      console.log(error);
      sendResponse.to_user(res, 400, error, error.message);
    }
  },
  navNameWithUrlUpdated: async (req, res) => {
    try {
      var idWiseReplace = req.body.Id;
      var name = req.body.name;
      var condition = {
        _id: idWiseReplace
      }
      var children = await db.medicine.findOne(condition);

      if (req.body.type == 'child' && req.body.subChildType != 4) {
        if (children) {
          var updatechildren = await db.medicine.findOneAndUpdate(
            { _id: idWiseReplace },
            {
              name: name,
              urlLink: req.body.urlLink
            },
            {
              new: true,
            }
          );
          if (updatechildren) {
            sendResponse.to_user(res, 200, null, "Update Succeded", updatechildren);
          }
          else {
            sendResponse.to_user(res, 202, null, "Name already exists", null);
          }
        }
      } else if (req.body.type == 'subChild' && req.body.subChildType != 4) {
        if (children) {
          for (var j = 0; j < children.children.length; j++) {
            if (children.children[j].name == req.body.childId) {


              var updateSubchildren = await db.medicine.updateOne(
                {
                  _id: idWiseReplace,
                  children: { $elemMatch: { name: req.body.childId } }
                },
                {
                  $set: {
                    "children.$.name": name,
                    "children.$.urlLink": req.body.urlLink,
                  },
                }
              );
              if (updateSubchildren) {
                sendResponse.to_user(res, 200, null, "Update Succeded", updateSubchildren);
              }
            }
          }
        }
      } else {
        if (children) {
          for (var j = 0; j < children.children.length; j++) {
            if (children.children[j].name == req.body.childId) {
              for (var k = 0; k < children.children[j].subChild.length; k++) {
                if (children.children[j].subChild[k].name == req.body.subChildId) {
                  var updateSubchildren = await db.medicine.updateOne(
                    {
                      _id: idWiseReplace,
                      children: { $elemMatch: { name: req.body.childId } }
                    },
                    {
                      $set: {
                        "subChild.$.name": name,
                        "children.$.urlLink": req.body.urlLink,
                      },
                    }
                  );
                  if (updateSubchildren) {
                    sendResponse.to_user(res, 200, null, "Update Succeded", updateSubchildren);
                  }
                }
              }
            }
          }
        }
      }
    } catch (error) {
      console.log(error);
      sendResponse.to_user(res, 400, error, error.message);
    }
  },
  getPlantRules: async (req, res) => {
    try {
      var obj = await db.plantRules.find({ status: 1 });
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  addPlantRules: async (req, res) => {
    try {
      var condition = {
        typeCode: req.body.typeCode,
        status: 1,
      };
      data = {
        typeCode: req.body.typeCode,
        value: req.body.value,
        Unit: req.body.Unit,
        comment: req.body.comment,
      };
      var success = await db.plantRules.findOne(condition);
      if (success) {
        sendResponse.to_user(
          res,
          409,
          "DATA_ALREADY_EXIST",
          "TypeCode already taken",
          success
        );
      } else {
        var obj = new db.plantRules(data);
        await obj.save();
        sendResponse.to_user(
          res,
          200,
          null,
          "New rule added added successfully",
          obj
        );
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  updatePlantRules: async (req, res) => {
    try {
      const filter = { _id: req.body.plantRulesId };
      update = {
        typeCode: req.body.typeCode,
        value: req.body.value,
        Unit: req.body.Unit,
        comment: req.body.comment,
      };
      var success = await db.plantRules.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Rule Not Found With Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Rule Updated Successfully",
          success
        );
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  deletePlantRules: async (req, res) => {
    try {
      var success = await db.plantRules.findByIdAndRemove(req.query.Id);
      if (!success) {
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
          " Deleted Successfully",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  ///Login api
  adminLogin: async (req, res) => {
    try {
      var condition = {
        adminEmail: req.body.adminEmail,
        password: encryptDecrypt.encrypt(req.body.password),
      };
      var adminData = await db.admin.findOne(condition);
      if (!adminData) {
        sendResponse.to_user(
          res,
          400,
          null,
          "Email ID or Password Incorrect",
          null
        );
      } else {
        authToken = generateToken.authToken({
          _id: adminData._id,
        });
        sendResponse.to_user(res, 200, null, "Login successfully!!", {
          adminToken: authToken,
          adminData: {
            adminName: adminData.adminName,
            adminEmail: adminData.adminEmail,
            profilePic: adminData.profilePic,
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
        adminEmail: req.body.emailId,
        // status: 1,
      };
      var adminData = await db.admin.findOne(condition);
      if (!adminData) {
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
        adminData.OTP = otpGen;
        adminData.otpExpireTime = time;
        adminData.verifyOtp = true;
        await adminData.save();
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
            adminData.adminName +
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
  addContent: async (req, res) => {
    try {
      var uploadImages = [];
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
      var data = {
        headLine: req.body.headLine,
        categoryId: req.body.categoryId,
        description: req.body.description,
        photo: uploadImages,//req.file.path,
        benefits: req.body.benefits,
        precautions: req.body.precautions,
        recommendedDosage: req.body.recommendedDosage,
        howToUse: req.body.howToUse,
        faqs: req.body.faqs,
        references: req.body.references,
      };
      let success = await db.plantContent(data);
      await success.save();
      if (success) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Content Add Sucessfull.",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  updateContent: async (req, res) => {
    try {
      const filter = { _id: req.body.Id };
      const update = {
        headLine: req.body.headLine,
        categoryId: mongoose.Types.ObjectId(req.body.categoryId),
        description: req.body.description,
        benefits: req.body.benefits,
        precautions: req.body.precautions,
        recommendedDosage: req.body.recommendedDosage,
        howToUse: req.body.howToUse,
        faqs: req.body.faqs,
        references: req.body.references,
      };
      var success = await db.plantContent.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "content not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          " content updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  deleteContent: async (req, res) => {
    try {
      var success = await db.plantContent.findByIdAndUpdate(
        {
          _id: req.query.Id,
        },
        {
          deletedStatus: 1,
        },
        {
          new: true,
        }
      );
      // var success = await db.plantContent.findByIdAndRemove(
      //   req.query.Id
      // );
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Content Not Found With Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Deleted",
          success
        );
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  permanetDeleteContent: async (req, res) => {
    try {
      var success = await db.plantContent.findByIdAndRemove(
        req.query.Id
      );
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Content Not Found With Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Deleted",
          success
        );
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getDeletedListContent: async (req, res) => {
    try {
      var condition = {
        deletedStatus: 1,
        $or: [
          {
            headLine: {
              $regex: ".*" + req.query.searchKey + ".*",
              $options: "si",
            },
          }
        ],
      };
      var obj = await db.plantContent.find(condition).sort({ 'headLine': 'asc' });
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
  },
  addSeller: async (req, res) => {
    try {
      var profilePicture = [];
      var uploadTexts = [];
      var imageArray = req.files;
      var i = 0;
    if (imageArray["profilePicture"]) {
      imageArray["profilePicture"].forEach(async (img) => {
        if (
          img["mimetype"] == "image/jpeg" ||
          img["mimetype"] == "image/png"
        ) {
          profilePicture.push({
            filePath: img["path"],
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

    var l = 0;
    if (imageArray["uploadTexts"]) {
      imageArray["uploadTexts"].forEach((txt) => {
        if (txt["mimetype"] == "text/plain" ||
          txt["mimetype"] ==
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
          txt["mimetype"] == "application/msword" ||
          txt["mimetype"] == "application/pdf") {
          uploadTexts.push({
            filePath: txt["path"],
            filename: imageArray.uploadTexts[0].originalname,
            // fileType: imageArray.uploadTexts[0].mimetype,
          });
          l++;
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

if(req.body.useType=='2'){
  var roleData = {
    role: req.body.useType,
    description: 'testing role data for Admin',//after need to dynamically change.
    previledge: 'admin',//email need to change spelling
  }
  var roleDataSuccess = await db.role(roleData);
   await roleDataSuccess.save();
}
if(roleDataSuccess){
  var userData = {
    userName: req.body.userName?req.body.userName:req.body.emailId,
    password: req.body.password,
    emailId: req.body.emailId,//email need to change spelling
    role: roleDataSuccess._id,//objectId but roll table need to add.
    useType: req.body.useType,
 }
 var userDataSuccess = await db.user(userData);
   await userDataSuccess.save();
}
    
//Location Table data start
      var addressData = {
        userId: userDataSuccess._id,
        // locationType:req.body.locationType,
        country: JSON.parse(req.body.country),/////how to get
        state: JSON.parse(req.body.state),/////how to get
        city: JSON.parse(req.body.city),/////how to get
        line1: req.body.line1,
        line2: req.body.line2,
        zipCode: req.body.zipCode,
        
     }
     var addressDataSuccess = await db.location(addressData);
       await addressDataSuccess.save();
       //personalInformation Table data start
     if(addressDataSuccess){
      var personalInformationData = {
              userId: userDataSuccess._id,
              firstName: req.body.firstName,
              middleName: req.body.middleName,
              lastName: req.body.lastName,
              birthDate: req.body.patientDOB,
              mobile: req.body.mobile,
              phoneCode: req.body.phoneCode,
              homePhone: req.body.homePhone,//need to ask
              officePhone: req.body.officePhone,//mobile need to change spelling
              birthDate:req.body.birthDate,
      }
      var personalInformationSuccess = await db.personalInformation(personalInformationData);
      await personalInformationSuccess.save();
     } 

    var contentCategoryList = [];

    var imageFileObj = {
      contentCategory:2,
      contentCategoryId: contentCategoryList,//req.file.path,
    };
    let contentDeliveryLocation = await db.contentDeliveryLocation(imageFileObj);
    await contentDeliveryLocation.save();

    if(contentDeliveryLocation){
      var data = {
         userId: userDataSuccess._id,
        companyUrl: req.body.companyUrl,
        description: req.body.description,
        contentCategoryLocId: contentDeliveryLocation._id,//req.file.path,
      };
      var sellerSuccess = await db.seller(data);
      await sellerSuccess.save();
    }
      if (sellerSuccess) {
        contentCategoryList.push({
          sellerId: sellerSuccess._id,
          images:profilePicture,
          docs:uploadTexts
        });
        var success = await db.contentDeliveryLocation.findByIdAndUpdate(
          { _id: contentDeliveryLocation._id },
          { contentCategoryId: contentCategoryList },
          {
            new: true,
          }
        );
        sendResponse.to_user(
          res,
          200,
          null,
          "Seller Add Sucessfull.",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addProduct: async (req, res) => {
    try {
      var uploadImages = [];
      var uploadVideos = [];

      var imageArray = req.files;
      var k = 0;
      if (imageArray["uploadImages"]) {
        imageArray["uploadImages"].forEach(async (img) => {
          if (
            img["mimetype"] == "image/jpeg" ||
            img["mimetype"] == "image/png"
          ) {
            uploadImages.push({
              filePath: img["path"],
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
      var j = 0;
      if (imageArray["uploadVideos"]) {
        imageArray["uploadVideos"].forEach((vid) => {
          if (
            vid["mimetype"] == "video/mp4" || vid["mimetype"] == "video/MP4" ||
            vid["mimetype"] == "video/3gpp" ||
            vid["mimetype"] == "video/x-flv" ||
            vid["mimetype"] == "application/x-mpegURL" ||
            vid["mimetype"] == "video/x-msvideo" ||
            vid["mimetype"] == "video/quicktime"
          ) {
            uploadVideos.push({
              filePath: vid["path"]
            });

            j++;
          } else {
            sendResponse.to_user(
              res,
              400,
              "File_type_Error",
              "Please upload video file for videos"
            );
          }
        });
      }

      var contentCategoryList = [];

      var imageFileObj = {
        contentCategory:0,
        contentCategoryId: contentCategoryList,//req.file.path,
      };
      let contentDeliveryLocation = await db.contentDeliveryLocation(imageFileObj);
      await contentDeliveryLocation.save();
  
  if(contentDeliveryLocation){
if(req.body.sellingPrice>0){
  var number = req.body.maxRetailPrice;
  var percentToGet = req.body.discountPercent;
  //Calculate the percent.
  var calculateValue = (percentToGet / 100) * number;
  var specialOfferPrice = number-calculateValue;

      var data = {
        discountPercent: req.body.discountPercent,
        sellerId: req.body.sellerId,
        categoryId: req.body.categoryId,
        subCatId: req.body.subCategoryId,
        name: req.body.name,
        description: req.body.description,
        contentCategoryId: contentDeliveryLocation._id,
        // productImage: uploadImages,//req.file.path,
        // productVideo: uploadVideos,
        sellingPrice: req.body.sellingPrice,
        maxRetailPrice: req.body.maxRetailPrice,
        specialOfferPrice: specialOfferPrice,
        availableUnits: req.body.availableUnits,
        color: req.body.color,
        weight: req.body.weight,
        inStock: req.body.inStock,
        skuNumber: req.body.skuNumber,
        upcNumber: req.body.upcNumber,
      };
      var successProduct = await db.product(data);
      await successProduct.save();
    }
  }
  if (successProduct) {
    contentCategoryList.push({
      productId: successProduct._id,
      images: uploadImages,//req.file.path,
      videos: uploadVideos,
    });
    var success = await db.contentDeliveryLocation.findByIdAndUpdate(
      { _id: contentDeliveryLocation._id },
      { contentCategoryId: contentCategoryList },
      {
        new: true,
      }
    );
  }
     
      if (success) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Product Add Sucessfull.",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  
  getProduct: async (req, res) => {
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
        productDeletedStatus: 0,
        $or: [
          {
            description: {
              $regex: ".*" + req.query.searchKey + ".*",
              $options: "si",
            },
          }
        ],
      };
      var obj = await db.product.paginate(condition, options);
      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "Content get successfully",
          obj.docs
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj.docs);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateProduct: async (req, res) => {
    try {
      const filter = { _id: req.body.Id };
      if(req.body.sellingPrice>0){
        var number = req.body.maxRetailPrice;
        var percentToGet = req.body.discountPercent;
        //Calculate the percent.
        var calculateValue = (percentToGet / 100) * number;
        var specialOfferPrice = number-calculateValue;


      const update = {
        categoryId: mongoose.Types.ObjectId(req.body.categoryId),
        discountPercent: req.body.discountPercent,
        name: req.body.name,
        description: req.body.description,
        // productImage: uploadImages,//req.file.path,
        availableUnits: req.body.availableUnits,
        sellingPrice: req.body.sellingPrice,
        maxRetailPrice: req.body.maxRetailPrice,
        specialOfferPrice: specialOfferPrice,
        color: req.body.color,
        weight: req.body.weight,
        inStock: req.body.inStock,
        skuNumber: req.body.skuNumber,
        upcNumber: req.body.upcNumber,
      };
      var success = await db.product.findByIdAndUpdate(filter, update, {
        new: true,
      });
    }
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "product not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Product updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  deleteProduct: async (req, res) => {
    try {

      var success = await db.product.findByIdAndUpdate(
        {
          _id: req.query.Id,
        },
        {
          productDeletedStatus: 1,
        },
        {
          new: true,
        }
      );
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Product Not Found With Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Deleted",
          success
        );
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  deleteStoryByIdOnImage: async (req, res) => {
    try {
      //image
      var uploadImage = await db.product.findOne({ _id: req.query.productId },
        {
          productImage: {
            $elemMatch: { _id: req.query.fileId }
          }
        });
      //video---
      var uploadVideo = await db.product.findOne({ _id: req.query.productId },
        {
          productVideo: {
            $elemMatch: { _id: req.query.fileId }
          }
        });


      if (uploadImage.productImage) {
        if (uploadImage.productImage.length > 0) {
          var arrIndex = `productImage.${req.query.index}`;
          var success = await db.product.updateOne({
            _id: req.query.productId,//ObjectId("6088effd504014487c5a3687"),
            productImage: {
              $elemMatch: { _id: req.query.fileId }//ObjectId("608bf8a13fe1462f7ce4acc3")}
            }
          },
            { $unset: { [arrIndex]: 1 } },
          )
        }
      }
      if (uploadVideo.productVideo) {
        if (uploadVideo.productVideo.length > 0) {
          var arrIndex = `productVideo.${req.query.index}`;
          var success = await db.product.updateOne(
            { _id: req.query.productId },
            {
              $pull: {

                productVideo: {
                  _id: req.query.fileId,
                },
              },
            },
            { upsert: true }
          );
        }
      }
      if (success.nModified == 1) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Removed successfully!!",
          null
        );
      }
    } catch (e) {
      console.log("err====", e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getProductCategory: async (req, res) => {
    try {
      var condition = {
        $or: [
          {
            name: {
              $regex: ".*" + req.query.searchKey + ".*",
              $options: "si",
            },
          }
        ],
      };
      var obj = await db.category.find(condition);
      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "Category get successfully",
          obj
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getSubProductCategory: async (req, res) => {
    try {
      var condition = {
        $or: [
          {
            name: {
              $regex: "." + req.query.searchKey + ".",
              $options: "si",
            },
          }
        ],
      };
      var obj = await db.subCategory.find(condition);
      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "Sub Category get successfully",
          obj
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  addSubProductCategory: async (req, res) => {
    try {
      var data = {
        name: req.body.name,
        categoryId: req.body.categoryId,
      };
      let success = await db.subCategory(data);
      await success.save();
      if (success) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Sub Category Add Sucessfull.",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  updateSubProductCategory:   async (req, res) => {
    try {
      const filter = { _id: req.body.subCategoryId };
      const update = {
        name: req.body.name,
        categoryId: req.body.categoryId,
      };
      var success = await db.subCategory.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "category not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "category updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  deleteSubProductCategory: async (req, res) => {
    try {
      var success = await db.subCategory.findByIdAndRemove(
        req.query.Id
      );
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "category Not Found With Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Deleted",
          success
        );
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getSeller: async (req, res) => {
    try {
      var condition = {
        $or: [
          {
            companyUrl: {
              $regex: ".*" + req.query.searchKey + ".*",
              $options: "si",
            },
          }
        ],
      };
      var obj = await db.seller.find(condition);
      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "Seller get successfully",
          obj
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  addSubProductCategory: async (req, res) => {
    try {
      var data = {
        name: req.body.name,
        categoryId: req.body.categoryId,
      };
      let success = await db.subCategory(data);
      await success.save();
      if (success) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Sub Category Add Sucessfull.",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addProductCategory: async (req, res) => {
    try {
      var data = {
        name: req.body.name,
      };
      let success = await db.category(data);
      await success.save();
      if (success) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Category Add Sucessfull.",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  updateProductCategory: async (req, res) => {
    try {
      const filter = { _id: req.body.Id };
      const update = {
        name: req.body.name,
      };
      var success = await db.category.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "category not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "category updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  deleteProductCategory: async (req, res) => {
    try {
      var success = await db.category.findByIdAndRemove(
        req.query.Id
      );
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "category Not Found With Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Deleted",
          success
        );
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  ///////ayurvedic category-
  getAyurvedicCategory: async (req, res) => {
    try {
      var condition = {
        $or: [
          {
            categoryName: {
              $regex: ".*" + req.query.searchKey + ".*",
              $options: "si",
            },
          }
        ],
      };
      var obj = await db.ayurvedicCategory.find(condition);
      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "Category get successfully",
          obj
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  addAyurvedicCategory: async (req, res) => {
    try {
      var data = {
        categoryName: req.body.categoryName,
      };
      let success = await db.ayurvedicCategory(data);
      await success.save();
      if (success) {
        sendResponse.to_user(
          res,
          200,
          null,
          "Category Add Sucessfull.",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  updateAyurvedicCategory: async (req, res) => {
    try {
      const filter = { _id: req.body.Id };
      const update = {
        categoryName: req.body.categoryName,
      };
      var success = await db.ayurvedicCategory.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "category not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "category updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  deleteAyurvedicCategory: async (req, res) => {
    try {
      var success = await db.ayurvedicCategory.findByIdAndRemove(
        req.query.Id
      );
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "category Not Found With Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Deleted",
          success
        );
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  // GET OTP
  getOtpTime: async (req, res) => {
    try {
      var emailOfUser = await db.admin.find({ adminEmail: req.query.id });
      var optTime = emailOfUser[0].otpExpireTime;
      if (emailOfUser != "") {
        sendResponse.to_user(res, 200, null, "admin get successfully", optTime);
      } else {
        sendResponse.to_user(
          res,
          200,
          "NO_CONTENT",
          "No admin Available",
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
        adminEmail: req.body.adminEmail,
      };
      var adminData = await db.admin.findOne(condition);
      if (!adminData) {
        sendResponse.to_user(res, 400, null, "Email ID doesn't Exist", null);
      } else if (adminData.OTP != req.body.OTP) {
        sendResponse.to_user(res, 202, null, " Invalid OTP", null);
      } else {
        adminData.verifyOtp = true;
        await adminData.save();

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
        var success = await db.admin.findOne({
          adminEmail: req.body.adminEmail,
          verifyOtp: true,
        });
        if (!success) {
          sendResponse.to_user(res, 400, null, "Email ID doesn't Exist", null);
        } else {
          await db.admin.findOneAndUpdate(
            {
              adminEmail: req.body.adminEmail,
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
  /// api for coupen
  addCoupon: async (req, res) => {
    try {
      var expiryTime = new Date(req.body.expiryTime); //req.body.expiryTime
      var condition = {
        couponName: req.body.couponName,
        status: 1,
      };
      data = {
        couponName: req.body.couponName,
        productCategory: req.body.categoryId,
        emailId: req.body.emailId,
        discountPercentage: req.body.discountPercentage,
        description: req.body.description,
        // expiryTime: Date.now() + (req.body.expiryTime * 86,400)
        expiryTime: expiryTime,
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
  getCoupon: async (req, res) => {
    try {
      var options = {
        populate: [
          {
            path: "productCategory",
            select: ["name"],
          },
        ],
        lean: true,
        page: 1,//parseInt(req.query.page) || 1,
        limit: 100,
        sort: { createdAt: -1 },
      };
      var condition = {
        status: 1 ,
      };
      var obj = await db.coupon.paginate(condition, options);
      if (obj != "") {
        sendResponse.to_user(
          res,
          200,
          null,
          "coupon get successfully",
          obj.docs
        );
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj.docs);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
    // try {
    //   var obj = await db.coupon.find({ status: 1 });
    //   if (obj != "") {
    //     sendResponse.to_user(res, 200, null, "coupon get successfully", obj);
    //   } else {
    //     sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", null);
    //   }
    // } catch (e) {
    //   sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    // }
  },
  updateCoupon: async (req, res) => {
    try {
      var expiryTime = new Date(req.body.expiryTime);
      const filter = { _id: req.body.couponId };
      update = {
        couponName: req.body.couponName,
        productCategory: req.body.categoryId,
        emailId: req.body.emailId,
        discountPercentage: req.body.discountPercentage,
        description: req.body.description,
        expiryTime: expiryTime,
        //expiryTime: req.body.expiryTime * 86400
      };

      var success = await db.coupon.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "Coupon Not Found With Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Coupon Updated Successfully",
          success
        );
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addAbout: async (req, res) => {
    try {
      var uploadImages = [];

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
      var data = {
        description: req.body.description,
      };
      var about_us = new db.about_us(data);
      await about_us.save();
      sendResponse.to_user(
        res,
        200,
        null,
        "Your about_us added successfully",
        about_us
      );
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  getAbout: async (req, res) => {
    try {
      var obj = await db.about_us.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "Content get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateAbout: async (req, res) => {
    try {
      const filter = { _id: req.body.Id };
      const update = {
        description: req.body.description,
      };
      var success = await db.about_us.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "about not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "About updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  deleteAbout: async (req, res) => {
    try {
      var success = await db.about_us.findByIdAndRemove({
        _id: req.query.Id,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "About Not Found With Id",
          null
        );
      } else {
        sendResponse.to_user(res, 200, null, "Deleted", success);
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
  getSubcategory: async (req, res) => {
    try {
      var selectedCategoryId = req.query.selectedCategoryId;
      finalArray = [];
      var filteredSubcategory = await db.subCategory.find({categoryId:selectedCategoryId});
      var categories = await db.category.find({});
      var index = categories.findIndex((category) =>
      selectedCategoryId === category.id
      );
      if (filteredSubcategory.length > 0) {
        for (var i = 0; i < filteredSubcategory.length; i++) {
          finalArray.push({
            id: filteredSubcategory[i].id,
            text: filteredSubcategory[i].name,
          });
        }
      } else {
        const filteredSubcategory = categories.filter((category) => {
          return category.id === selectedCategoryId;
        });
        for (var i = 0; i < filteredSubcategory.length; i++) {
          finalArray.push({
            id: filteredSubcategory[i].id,
            text: filteredSubcategory[i].name,
          });
        }

      }
      sendResponse.to_user(res, 200, null, "State list found", finalArray);
    } catch (e) {
      console.log("err====", e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  addCarrier: async (req, res) => {
    try {
      if (req.body.city) {
        cityCheck = req.body.city;
        var city_object =
          !/[^,:{}\[\]0-9.\-+Eaeflnr-u \n\r\t]/.test(
            cityCheck.replace(/"(\\.|[^"\\])*"/g, "")
          ) && eval("(" + cityCheck + ")");
        var type = typeof city_object;
        if (type == "object") {
          city = JSON.parse(req.body.city);
          if (!city.id) {
            sendResponse.to_user(
              res,
              400,
              "valiadtion_Error",
              "city is required",
              null
            );
            return;
          }
        } else {
          sendResponse.to_user(
            res,
            400,
            "format_Error",
            "city is not in json object format ",
            null
          );
          return;
        }
      } else {
        city = {
          id: "null",
          name: "null",
          state_id: "null",
        };
      }
      countryCheck = req.body.country;
      var country_object =
        !/[^,:{}\[\]0-9.\-+Eaeflnr-u \n\r\t]/.test(
          countryCheck.replace(/"(\\.|[^"\\])*"/g, "")
        ) && eval("(" + countryCheck + ")");
      var type = typeof country_object;
      if (type == "object") {
        country = JSON.parse(req.body.country);
        if (!country.id) {
          sendResponse.to_user(
            res,
            400,
            "valiadtion_Error",
            "country is required",
            null
          );
          return;
        }
      } else {
        sendResponse.to_user(
          res,
          400,
          "format_Error",
          "country is not in json object format ",
          null
        );
        return;
      }
      stateCheck = req.body.state;
      var state_object =
        !/[^,:{}\[\]0-9.\-+Eaeflnr-u \n\r\t]/.test(
          stateCheck.replace(/"(\\.|[^"\\])*"/g, "")
        ) && eval("(" + stateCheck + ")");
      var type = typeof state_object;
      if (type == "object") {
        state = JSON.parse(req.body.state);
        if (!state.id) {
          sendResponse.to_user(
            res,
            400,
            "valiadtion_Error",
            "state is required",
            null
          );
          return;
        }
      } else {
        sendResponse.to_user(
          res,
          400,
          "format_Error",
          "state is not in json object format ",
          null
        );
        return;
      }
      var uploadImages = [];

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

      const data = {
        name: req.body.name,
        description: req.body.description,
        phone: req.body.phone,
        mobile:req.body.phone,
        country: country,
        carrierImage:uploadImages,
        city: city,
        state: state,
        email:req.body.email, 
        line1:req.body.line1,
        line2:req.body.line2,
      };
      var carrier = new db.carrier(data);
      await carrier.save();
       sendResponse.to_user(
        res,
        200,
        null,
        "Your carrier added successfully",
        carrier
      );
    } catch (e) {
      console.log("err====", e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  getCarrier: async (req, res) => {
    try {
      var obj = await db.carrier.find({});
      if (obj != "") {
        sendResponse.to_user(res, 200, null, "Content get successfully", obj);
      } else {
        sendResponse.to_user(res, 200, "NO_CONTENT", "No Data Avilable", obj);
      }
    } catch (e) {
      sendResponse.to_user(res, 400, "Bad request", "Something went wrong");
    }
  },
  updateCarrier: async (req, res) => {
    try {
      const filter = { _id: req.body.Id };
     
      const update = {
        name: req.body.name,
        description: req.body.description,
        // productImage: uploadImages,//req.file.path,
        phone: req.body.phone,
        // mobile: req.body.mobile,
        email: req.body.email,
        country: JSON.parse(req.body.country),
        city: JSON.parse(req.body.city),
        state: JSON.parse(req.body.state),
        line1: req.body.line1,
        line2: req.body.line2,
      
      };
      var success = await db.carrier.findByIdAndUpdate(filter, update, {
        new: true,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "carrier not found with this Id",
          null
        );
      } else {
        sendResponse.to_user(
          res,
          200,
          null,
          "Carrier updated successfully ",
          success
        );
      }
    } catch (e) {
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
  deleteCarrier: async (req, res) => {
    try {
      var success = await db.carrier.findByIdAndRemove({
        _id: req.query.Id,
      });
      if (!success) {
        sendResponse.to_user(
          res,
          404,
          "DATA_NOT_FOUND",
          "About Not Found With Id",
          null
        );
      } else {
        sendResponse.to_user(res, 200, null, "Deleted", success);
      }
    } catch (e) {
      console.log(e);
      sendResponse.to_user(res, 400, e, "Something went wrong");
    }
  },
};
